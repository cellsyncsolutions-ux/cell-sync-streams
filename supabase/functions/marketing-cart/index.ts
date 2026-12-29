import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@4.6.7';
import { canTrackCart, marketingMetric } from '../_shared/marketing-rules.ts';

const headers = { ...corsHeaders, 'Content-Type': 'application/json' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });
const itemSchema = z.object({
  productId: z.string().min(1).max(150), name: z.string().min(1).max(200),
  price: z.number().finite().min(0).max(100000), quantity: z.number().int().min(1).max(999),
  // The old 7ml value is accepted only for carts saved before the size correction.
  water: z.enum(['3ml', '10ml', '7ml']).optional(),
});
const schema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('opt_in'), items: z.array(itemSchema).min(1).max(100) }),
  z.object({ action: z.literal('track'), items: z.array(itemSchema).max(100) }),
  z.object({ action: z.literal('completed'), orderId: z.string().uuid() }),
]);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  try {
    const url = Deno.env.get('SUPABASE_URL');
    const anon = Deno.env.get('SUPABASE_ANON_KEY');
    const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const key = Deno.env.get('KLAVIYO_API_KEY');
    const lovable = Deno.env.get('LOVABLE_API_KEY');
    if (!url || !anon || !service || !key || !lovable) return json({ error: 'Marketing connection is unavailable' }, 503);
    const auth = req.headers.get('Authorization') ?? '';
    const client = createClient(url, anon, { global: { headers: { Authorization: auth } } });
    const { data: { user } } = await client.auth.getUser();
    if (!user?.email) return json({ error: 'Unauthorized' }, 401);
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json({ error: 'Invalid cart request' }, 400);
    const admin = createClient(url, service);
    const { data: saved, error: savedError } = await admin.from('marketing_carts').select('*').eq('user_id', user.id).maybeSingle();
    if (savedError) throw savedError;
    const body = parsed.data;
    if (body.action !== 'opt_in' && !saved?.consent_at) return json({ tracked: false, reason: 'no_consent' });

    const gateway = async (path: string, payload: unknown) => {
      const response = await fetch(`https://connector-gateway.lovable.dev/klaviyo/${path}`, {
        method: 'POST', headers: {
          Authorization: `Bearer ${lovable}`, 'X-Connection-Api-Key': key,
          revision: '2026-07-15', Accept: 'application/vnd.api+json', 'Content-Type': 'application/vnd.api+json',
        }, body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const details = await response.text();
        console.error('Klaviyo request failed', response.status, details);
        return { status: response.status, details };
      }
      return null;
    };

    // Subscription happens only after the shopper actively checks the optional box.
    // Subsequent cart events never re-subscribe an address that opted out in Klaviyo.
    if (body.action === 'opt_in') {
      const failure = await gateway('profile-subscription-bulk-create-jobs/', { data: {
        type: 'profile-subscription-bulk-create-job', attributes: {
          custom_source: 'Cell Sync checkout — optional cart reminders',
          profiles: { data: [{ type: 'profile', attributes: {
            email: user.email, subscriptions: { email: { marketing: { consent: 'SUBSCRIBED' } } },
          } }] },
        },
      } });
      if (failure) return json({ error: 'Klaviyo subscription failed', ...failure }, failure.status);
    }

    const checkoutId = saved?.checkout_id ?? crypto.randomUUID();
    let metric = marketingMetric('checkout');
    let uniqueId = `checkout-${checkoutId}`;
    let properties: Record<string, unknown>;
    let nextItems: unknown[];
    let nextCheckoutId: string | null = checkoutId;
    if (body.action === 'completed') {
      const { data: order, error } = await admin.from('orders')
        .select('id,user_id,total,order_items(product_id,product_name,quantity,unit_price)')
        .eq('id', body.orderId).eq('user_id', user.id).maybeSingle();
      if (error) throw error;
      if (!order?.order_items?.length) return json({ error: 'Order not found' }, 404);
      metric = marketingMetric('completed'); uniqueId = `order-${order.id}`;
      properties = { OrderId: order.id, Value: Number(order.total) };
      nextItems = []; nextCheckoutId = null;
    } else {
      nextItems = body.items;
      if (!canTrackCart(body.action === 'opt_in' || Boolean(saved?.consent_at), body.items.length)) {
        metric = marketingMetric('cleared'); uniqueId = `cleared-${checkoutId}`;
        nextCheckoutId = null;
      }
      properties = {
        CheckoutId: checkoutId, CheckoutURL: 'https://cellsyncsolutions.com/checkout?recover=1',
        Items: body.items.map((i) => ({ ProductName: i.name, Quantity: i.quantity, Price: i.price })),
        Value: body.items.reduce((sum, i) => sum + i.price * i.quantity, 0),
      };
    }
    const { error: saveError } = await admin.from('marketing_carts').upsert({
      user_id: user.id, consent_at: saved?.consent_at ?? new Date().toISOString(),
      cart_items: nextItems, checkout_id: nextCheckoutId, updated_at: new Date().toISOString(),
    });
    if (saveError) throw saveError;
    const failure = await gateway('events/', { data: { type: 'event', attributes: {
      unique_id: uniqueId, properties,
      metric: { data: { type: 'metric', attributes: { name: metric } } },
      profile: { data: { type: 'profile', attributes: { email: user.email } } },
    } } });
    if (failure) return json({ error: 'Klaviyo event failed', ...failure }, failure.status);
    return json({ tracked: true });
  } catch (e) {
    console.error('marketing-cart failed', e);
    return json({ error: 'Could not update marketing reminder' }, 500);
  }
});