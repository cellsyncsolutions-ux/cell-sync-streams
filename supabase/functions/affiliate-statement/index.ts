import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { z } from 'npm:zod@3'
import { caller, isAdmin, json, serviceClient } from '../_shared/http.ts'
import { sendTemplateEmail } from '../_shared/transactional-email-templates/send-email.ts'

const Body = z.object({ affiliateId: z.string().uuid(), month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/).optional() })

// Administrator-only: emails one affiliate their summary for one month (last month by default).
// Figures come from the same dashboard calculation the affiliate sees.
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
  try {
    const who = await caller(req)
    if (!who) return json({ error: 'Unauthorized' }, 401)
    if (!(await isAdmin(who.user.id))) return json({ error: 'Forbidden' }, 403)
    const parsed = Body.safeParse(await req.json().catch(() => ({})))
    if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400)
    const { data: aff } = await serviceClient().from('affiliates').select('id, name, email').eq('id', parsed.data.affiliateId).maybeSingle()
    if (!aff) return json({ error: 'Affiliate not found' }, 404)
    const email = (aff.email ?? '').trim()
    if (!z.string().email().safeParse(email).success) return json({ sent: false, reason: 'no_email' })

    const now = new Date()
    const prev = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1))
    const month = parsed.data.month ?? `${prev.getUTCFullYear()}-${String(prev.getUTCMonth() + 1).padStart(2, '0')}`
    const { data: dash, error } = await who.client.rpc('affiliate_dashboard', { _affiliate_id: aff.id })
    if (error || !dash) throw error ?? new Error('No dashboard data')
    const d = dash as { totals?: Record<string, number>; monthly?: { month: string; orders: number; net_sales: number; commission: number }[] }
    const m = (d.monthly ?? []).find((x) => x.month === month)
    if (!m) return json({ sent: false, reason: 'month_out_of_range' })
    const earned = Number(d.totals?.commission_earned ?? 0), paid = Number(d.totals?.commission_paid ?? 0)
    const [y, mo] = month.split('-').map(Number)
    const monthLabel = new Date(Date.UTC(y, mo - 1, 15)).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })
    const result = await sendTemplateEmail('affiliate-statement', email, {
      templateData: {
        name: aff.name, monthLabel, orders: Number(m.orders), productSales: Number(m.net_sales), commission: Number(m.commission),
        earned, paid, balance: Math.max(0, earned - paid), pending: Number(d.totals?.commission_pending ?? 0),
      },
      idempotencyKey: `affiliate-statement-${aff.id}-${month}-${now.toISOString().slice(0, 10)}`,
    })
    return json({ ...result, month })
  } catch (e) {
    console.error('affiliate-statement failed', e)
    return json({ error: 'Could not send the summary' }, 500)
  }
})
