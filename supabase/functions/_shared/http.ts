import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { createClient } from 'npm:@supabase/supabase-js@2'

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

export const serviceClient = () => createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)

/** The signed-in caller and a client that acts as them, or null when the request is not signed in. */
export async function caller(req: Request) {
  const authHeader = req.headers.get('Authorization') ?? ''
  if (!authHeader) return null
  const client = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: authHeader } } })
  const { data } = await client.auth.getUser()
  return data?.user ? { user: data.user, client } : null
}

export async function isAdmin(userId: string) {
  const { data } = await serviceClient().from('user_roles').select('role').eq('user_id', userId).eq('role', 'admin').maybeSingle()
  return !!data
}
