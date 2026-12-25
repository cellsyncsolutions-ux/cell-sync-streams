import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { z } from 'npm:zod@3'
import { json, serviceClient } from '../_shared/http.ts'
import { sendTemplateEmail } from '../_shared/transactional-email-templates/send-email.ts'

const Body = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(40).optional().default(''),
  audience: z.string().trim().min(3).max(500),
  message: z.string().trim().max(2000).optional().default(''),
  website: z.string().max(200).optional().default(''),
})

// Public "Become an affiliate" form: stores the application and emails the fixed shop-owner address.
// It never creates an affiliate or a code; an administrator approves applications.
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
  try {
    const parsed = Body.safeParse(await req.json().catch(() => ({})))
    if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400)
    const d = parsed.data
    if (d.website) return json({ ok: true })
    const { data: row, error } = await serviceClient().from('affiliate_applications')
      .insert({ name: d.name, email: d.email.toLowerCase(), phone: d.phone || null, audience: d.audience, message: d.message || null })
      .select('id').single()
    if (error || !row) { console.error('application insert failed', error); return json({ error: 'Could not save your application' }, 500) }
    try {
      await sendTemplateEmail('affiliate-application', '', {
        templateData: { name: d.name, email: d.email, phone: d.phone, audience: d.audience, message: d.message },
        idempotencyKey: `affiliate-application-${row.id}`, replyTo: d.email,
      })
    } catch (e) { console.error('application notification failed', e) }
    return json({ ok: true })
  } catch (e) {
    console.error('affiliate-apply failed', e)
    return json({ error: 'Unexpected error' }, 500)
  }
})
