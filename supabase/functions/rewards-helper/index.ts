import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@4';
import type {} from '../_shared/ai-gateway/models.d.ts';
import { streamResponse, GatewayError } from 'npm:@lovable.dev/ai-gateway@0.4.1';
import { rewardsSnapshot } from './rules.ts';

const schema = z.object({
  lang: z.enum(['en', 'es']),
  topic: z.enum(['balance', 'redeem', 'earn']),
  cart: z.object({ merchandise: z.number().finite().min(0).max(1000000),
    redeemPoints: z.number().int().min(0).max(100000000) }).strict().optional(),
}).strict();
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
});

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  try {
    const client = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
    });
    const { data: { user }, error: authError } = await client.auth.getUser();
    if (authError || !user) return json({ error: 'Sign in to see your rewards explanation.' }, 401);
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return json({ error: 'Invalid rewards question.', fields: parsed.error.flatten().fieldErrors }, 400);
    const { data: profile, error } = await client.from('profiles').select('points').eq('id', user.id).maybeSingle();
    if (error || !profile) return json({ error: 'Your points balance could not be loaded.' }, 503);
    const snapshot = rewardsSnapshot(Number(profile.points ?? 0), parsed.data.cart);
    const controls = parsed.data.lang === 'es'
      ? 'At checkout use the exact Spanish control names: enter points in “Puntos para canjear”, choose “Aplicar máximo”, or “Borrar” to remove redemption. Do not use English control names.'
      : 'At checkout enter points in “Points to redeem”, choose “Apply max”, or “Clear” to remove redemption.';
    // The customer context contains numbers only: no names, contact details, products, or order history.
    const stream = await streamResponse({
      model: 'openai/gpt-6-astra',
      reasoning: { effort: 'low' },
      instructions: `You explain Cell Sync Solutions rewards in plain language. Reply only in ${parsed.data.lang === 'es' ? 'Spanish' : 'English'}, in 3-5 short sentences without markdown. Use the supplied calculated values exactly. Explain the requested topic, always including the points balance and its USD discount value. 100 points = $1 off merchandise, not cash. Earn 20 points per whole dollar of merchandise after discounts and redeemed rewards, never on shipping; add 1000 points ($10) for EVERY full $100 of that spending in one order. Any custom integer points amount is allowed up to balance and merchandise value; tier cards are shortcuts, not minimums. ${controls} Without a cart do not invent a checkout maximum or earnings estimate. Cart numbers are an estimate from the current screen, not a guaranteed quote. New order submissions are currently paused until payment is ready: explain redemption as a preview, never say an order can be placed now. Rewards redemption may reduce free Ground Advantage eligibility (remaining merchandise must be at least $200). Do not claim expiration rules, issue refunds, change balances, place orders, invent offers, or give product/medical/dosing advice.`,
      input: [{ role: 'user', content: JSON.stringify({ topic: parsed.data.topic, ...snapshot }) }],
    });
    let explanation = '';
    let completed = false;
    let refused = false;
    for await (const event of stream) {
      if (event.type === 'response.output_text.delta') explanation += event.delta;
      if (event.type === 'response.refusal.delta' || event.type === 'response.refusal.done') refused = true;
      if (event.type === 'response.completed') completed = event.response.status === 'completed';
    }
    if (!completed || refused || !explanation.trim()) return json({ error: 'The explanation could not be completed. Your rewards have not changed.' }, 502);
    return json({ explanation: explanation.trim(), snapshot });
  } catch (error) {
    if (error instanceof GatewayError) {
      console.error('Rewards helper gateway failure', { code: error.code, ids: error.ids, outcome: error.outcome });
      const filtered = error.remote?.code === 'content_filter';
      return json({ error: filtered ? 'This explanation could not be provided.' : 'AI explanation is unavailable. Your points and checkout remain unchanged.', code: error.code }, error.httpStatus === 402 ? 402 : 503);
    }
    console.error('Rewards helper application failure');
    return json({ error: 'Your rewards explanation is unavailable. Please try again later.' }, 503);
  }
});