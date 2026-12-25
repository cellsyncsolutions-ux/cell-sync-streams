import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { z } from 'npm:zod@3'
import { caller, json, serviceClient } from '../_shared/http.ts'
import { sendTemplateEmail } from '../_shared/transactional-email-templates/send-email.ts'

const Body = z.object({ orderId: z.string().uuid() })

// Called by the buyer after checkout. The buyer can only name their own order; the recipient is the
// affiliate credited on that order by the server, and the email carries no customer details.
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
  try {
    const who = await caller(req)
    if (!who) return json({ error: 'Unauthorized' }, 401)
    const parsed = Body.safeParse(await req.json().catch(() => ({})))
    if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400)
    const admin = serviceClient()
    const { data: order } = await admin.from('orders')
      .select('id, user_id, total, shipping_cost, coupon_code, affiliate_id, affiliate_commission_rate')
      .eq('id', parsed.data.orderId).eq('user_id', who.user.id).maybeSingle()
    if (!order) return json({ error: 'Not found' }, 404)
    if (!order.affiliate_id) return json({ sent: false, reason: 'no_affiliate' })
    const { data: aff } = await admin.from('affiliates').select('name, email, active, commission_rate').eq('id', order.affiliate_id).maybeSingle()
    const email = (aff?.email ?? '').trim()
    if (!aff?.active || !z.string().email().safeParse(email).success) return json({ sent: false, reason: 'no_recipient' })
    const rate = Number(order.affiliate_commission_rate ?? aff.commission_rate)
    const { data: commission, error } = await admin.rpc('affiliate_order_commission', { _total: order.total, _shipping: order.shipping_cost, _rate: rate })
    if (error) throw error
    const result = await sendTemplateEmail('affiliate-sale', email, {
      templateData: {
        name: aff.name, orderRef: order.id.slice(0, 8).toUpperCase(), code: order.coupon_code ?? '',
        productSales: Math.max(0, Number(order.total) - Number(order.shipping_cost)), rate, commission: Number(commission ?? 0),
      },
      idempotencyKey: `affiliate-sale-${order.id}`,
    })
    return json(result)
  } catch (e) {
    console.error('affiliate-sale-email failed', e)
    return json({ error: 'Could not send the notice' }, 500)
  }
})
