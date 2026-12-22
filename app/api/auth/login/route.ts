import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse, type NextRequest } from 'next/server'

export async function POST(request: NextRequest) {
  const { email, password } = await request.json()

  console.log('[login] tentative de connexion pour:', email)

  if (!email || !password) {
    return NextResponse.json({ error: 'Email ou mot de passe manquant.' }, { status: 400 })
  }

  const cookieStore = await cookies()

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options)
          })
        },
      },
    },
  )

  const { data, error } = await supabase.auth.signInWithPassword({ email, password })

  if (error || !data.user) {
    console.error('[login] ERREUR Supabase:', error?.message)
    return NextResponse.json(
      { error: error?.message ?? 'Email ou mot de passe incorrect.' },
      { status: 401 },
    )
  }

  console.log('[login] succès. user id:', data.user.id)

  let role: string | null = null
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', data.user.id)
    .single()

  if (profileError) {
    console.log('[login] profil introuvable, rôle par défaut (étudiant):', profileError.message)
  } else {
    role = profile?.role ?? null
  }

  const redirect = role === 'admin' ? '/admin' : '/espace/agenda'
  console.log('[login] redirection vers:', redirect)

  return NextResponse.json({ ok: true, redirect })
}