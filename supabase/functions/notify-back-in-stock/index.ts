import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { sendTemplateEmail } from '../_shared/transactional-email-templates/send-email.ts'

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

// Admin-only: emails everyone waiting on a product/variant once it becomes available.
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  try {
    const authHeader = req.headers.get('Authorization') ?? ''
    if (!authHeader) return json({ error: 'Unauthorized' }, 401)
    const url = Deno.env.get('SUPABASE_URL')!
    const userClient = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: authHeader } } })
    const { data: u } = await userClient.auth.getUser()
    if (!u?.user) return json({ error: 'Unauthorized' }, 401)
    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
    const { data: isAdmin } = await admin.rpc('has_role', { _user_id: u.user.id, _role: 'admin' })
    if (!isAdmin) return json({ error: 'Forbidden' }, 403)

    const body = await req.json().catch(() => ({}))
    const productId = typeof body?.productId === 'string' ? body.productId.slice(0, 100) : ''
    const variant = typeof body?.variant === 'string' ? body.variant.slice(0, 50) : ''
    const productName = typeof body?.productName === 'string' ? body.productName.slice(0, 150) : productId
    if (!productId) return json({ error: 'Missing productId' }, 400)

    const { data: reqs, error } = await admin.from('back_in_stock_requests')
      .select('id, email, variant').eq('product_id', productId).is('notified_at', null).limit(300)
    if (error) return json({ error: error.message }, 500)
    // A request without a dosage means "any dosage"; otherwise match the dosage.
    const targets = (reqs ?? []).filter((r) => !variant || r.variant === '' || r.variant === variant)

    let sent = 0
    for (const r of targets) {
      try {
        const res = await sendTemplateEmail('back-in-stock', r.email, {
          templateData: {
            productName: variant ? `${productName} — ${variant}` : productName,
            productUrl: `https://cellsyncsolutions.com/product/${encodeURIComponent(productId)}`,
          },
          idempotencyKey: `back-in-stock-${r.id}`,
        })
        if (res?.sent !== false) sent++
        await admin.from('back_in_stock_requests').update({ notified_at: new Date().toISOString() }).eq('id', r.id)
      } catch (e) {
        console.error('back-in-stock send failed', r.id, e)
      }
    }
    return json({ notified: sent, waiting: targets.length })
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : 'Unexpected error' }, 500)
  }
})
