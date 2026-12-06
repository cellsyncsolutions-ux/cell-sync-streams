import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { sendTemplateEmail } from '../_shared/transactional-email-templates/send-email.ts'

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
  try {
    const url = Deno.env.get('SUPABASE_URL')
    const anon = Deno.env.get('SUPABASE_ANON_KEY')
    const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    if (!url || !anon || !service) return json({ error: 'Server configuration error' }, 500)
    const auth = req.headers.get('Authorization') ?? ''
    const client = createClient(url, anon, { global: { headers: { Authorization: auth } } })
    const { data: { user } } = await client.auth.getUser()
    if (!user) return json({ error: 'Unauthorized' }, 401)
    const body = await req.json().catch(() => ({}))
    const orderId = typeof body.orderId === 'string' ? body.orderId : ''
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(orderId)) return json({ error: 'Invalid orderId' }, 400)
    const admin = createClient(url, service)
    // The browser can name only its own order, never a recipient or template.
    const { data: order, error } = await admin.from('orders')
      .select('id,user_id,shipping_name,shipping_method,total,points_earned,points_reversed,order_items(product_name,variant,quantity,unit_price)')
      .eq('id', orderId).eq('user_id', user.id).maybeSingle()
    if (error) throw error
    if (!order || !order.order_items?.length) return json({ error: 'Order not found' }, 404)
    const { data: profile, error: profileError } = await admin.from('profiles').select('email,full_name,points').eq('id', user.id).maybeSingle()
    if (profileError) throw profileError
    const recipient = profile?.email || user.email
    if (!recipient) return json({ sent: false, reason: 'no_email_on_file' })
    const result = await sendTemplateEmail('order-confirmed', recipient, {
      idempotencyKey: `order-confirmed-${order.id}`,
      templateData: {
        orderNumber: order.id.slice(0, 8).toUpperCase(), customerName: order.shipping_name || profile?.full_name || '',
        shippingMethod: order.shipping_method || '', total: Number(order.total),
        pointsEarned: order.points_reversed ? 0 : Number(order.points_earned ?? 0), pointsBalance: Number(profile?.points ?? 0),
        items: order.order_items.map((item: Record<string, unknown>) => ({ name: `${item.product_name}${item.variant ? ` — ${item.variant}` : ''}`, quantity: Number(item.quantity), unitPrice: Number(item.unit_price) })),
      },
    })
    return json(result)
  } catch (error) {
    console.error('Order confirmation failed', error)
    return json({ error: error instanceof Error ? error.message : 'Could not send order confirmation' }, 500)
  }
})