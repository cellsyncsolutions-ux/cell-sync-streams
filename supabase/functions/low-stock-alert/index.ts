import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { z } from 'npm:zod@3'
import { sendTemplateEmail } from '../_shared/transactional-email-templates/send-email.ts'

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

const Body = z.object({ orderId: z.string().uuid() })

// Called by the buyer after checkout; only checks that buyer's own order and emails the fixed shop-owner address.
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  try {
    const authHeader = req.headers.get('Authorization') ?? ''
    if (!authHeader) return json({ error: 'Unauthorized' }, 401)
    const url = Deno.env.get('SUPABASE_URL')!
    const userClient = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: authHeader } } })
    const { data: u } = await userClient.auth.getUser()
    if (!u?.user) return json({ error: 'Unauthorized' }, 401)

    const parsed = Body.safeParse(await req.json().catch(() => ({})))
    if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400)

    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
    const { data: order } = await admin.from('orders').select('id, user_id, order_items(product_id, variant)').eq('id', parsed.data.orderId).maybeSingle()
    if (!order || order.user_id !== u.user.id) return json({ error: 'Not found' }, 404)

    const low: { name: string; quantity: number; threshold: number }[] = []
    for (const it of order.order_items ?? []) {
      const [pid, v = ''] = String(it.product_id).split('::')
      const variant = v || it.variant || ''
      const { data: inv } = await admin.from('product_inventory').select('product_name, variant, quantity, low_stock_threshold')
        .eq('product_id', pid).eq('variant', variant).maybeSingle()
      if (inv && inv.quantity <= inv.low_stock_threshold) {
        low.push({ name: `${inv.product_name}${inv.variant ? ` — ${inv.variant}` : ''}`, quantity: inv.quantity, threshold: inv.low_stock_threshold })
      }
    }
    if (!low.length) return json({ sent: false, reason: 'nothing_low' })

    const res = await sendTemplateEmail('low-stock-alert', 'cellsyncsolutions@gmail.com', {
      templateData: { items: low },
      idempotencyKey: `low-stock-${order.id}`,
    })
    return json({ sent: res?.sent !== false, count: low.length })
  } catch (e) {
    console.error('low-stock-alert failed', e)
    return json({ error: 'Unexpected error' }, 500)
  }
})
