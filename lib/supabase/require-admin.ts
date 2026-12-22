import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

// Returns the client of the signed-in admin, or the error response to send back.
export async function requireAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { supabase: null, denied: NextResponse.json({ error: 'Non authentifié.' }, { status: 401 }) }
  }

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') {
    return { supabase: null, denied: NextResponse.json({ error: 'Accès refusé.' }, { status: 403 }) }
  }
  return { supabase, denied: null }
}
