import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { z } from 'npm:zod@3'
import { json, serviceClient } from '../_shared/http.ts'
import { sendTemplateEmail } from '../_shared/transactional-email-templates/send-email.ts'

const Body = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  topic: z.enum(['general', 'order', 'shipping', 'test-results', 'wholesale', 'other']).default('general'),
  orderRef: z.string().trim().max(40).optional().default(''),
  message: z.string().trim().min(5).max(4000),
  lang: z.enum(['en', 'es']).optional(),
  // Hidden field: people leave it empty.
  website: z.string().max(200).optional().default(''),
})

// Public contact form: stores every message, then emails the fixed shop-owner address.
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
  try {
    const parsed = Body.safeParse(await req.json().catch(() => ({})))
    if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400)
    const d = parsed.data
    if (d.website) return json({ ok: true }) // a bot: nothing stored or sent
    const { data: row, error } = await serviceClient().from('contact_submissions')
      .insert({ name: d.name, email: d.email, topic: d.topic, order_ref: d.orderRef || null, message: d.message, lang: d.lang ?? null })
      .select('id').single()
    if (error || !row) { console.error('contact insert failed', error); return json({ error: 'Could not save your message' }, 500) }
    try {
      await sendTemplateEmail('contact-message', '', {
        templateData: { name: d.name, email: d.email, topic: d.topic, orderRef: d.orderRef, message: d.message },
        idempotencyKey: `contact-message-${row.id}`, replyTo: d.email,
      })
    } catch (e) { console.error('contact notification failed', e) }
    return json({ ok: true })
  } catch (e) {
    console.error('contact-submit failed', e)
    return json({ error: 'Unexpected error' }, 500)
  }
})
