import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { z } from 'npm:zod@3'
import { caller, isAdmin, json, serviceClient } from '../_shared/http.ts'
import { sendTemplateEmail } from '../_shared/transactional-email-templates/send-email.ts'

const Body = z.object({ affiliateId: z.string().uuid() })

// Administrator-only: emails one affiliate the link to their dashboard. The recipient is always the address saved on the affiliate.
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
  try {
    const who = await caller(req)
    if (!who) return json({ error: 'Unauthorized' }, 401)
    if (!(await isAdmin(who.user.id))) return json({ error: 'Forbidden' }, 403)
    const parsed = Body.safeParse(await req.json().catch(() => ({})))
    if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400)
    const admin = serviceClient()
    const { data: aff } = await admin.from('affiliates').select('id, name, email, active, commission_rate').eq('id', parsed.data.affiliateId).maybeSingle()
    if (!aff) return json({ error: 'Affiliate not found' }, 404)
    const email = (aff.email ?? '').trim()
    if (!z.string().email().safeParse(email).success) return json({ sent: false, reason: 'no_email' })
    if (!aff.active) return json({ sent: false, reason: 'inactive' })
    const { data: codes } = await admin.from('coupons').select('code, discount_percent').eq('affiliate_id', aff.id).eq('active', true).order('code')
    // One invitation per affiliate per hour, so a double click sends one email.
    const hour = new Date().toISOString().slice(0, 13)
    const result = await sendTemplateEmail('affiliate-invite', email, {
      templateData: { name: aff.name, email, rate: Number(aff.commission_rate), codes: (codes ?? []).map((c) => ({ code: c.code, discount: Number(c.discount_percent) })) },
      idempotencyKey: `affiliate-invite-${aff.id}-${hour}`,
    })
    if (result.sent) await admin.from('affiliates').update({ invited_at: new Date().toISOString() }).eq('id', aff.id)
    return json(result)
  } catch (e) {
    console.error('affiliate-invite failed', e)
    return json({ error: 'Could not send the invitation' }, 500)
  }
})
