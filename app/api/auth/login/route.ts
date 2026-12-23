import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { findProfile } from '@/lib/session'

export async function POST(request: Request) {
  const { email, password } = (await request.json().catch(() => ({}))) as Record<string, unknown>
  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
    return NextResponse.json({ error: 'Email ou mot de passe manquant.' }, { status: 400 })
  }

  const { data, error } = await auth.signIn.email({ email: email.trim().toLowerCase(), password })
  if (error || !data?.user) {
    // 403 is the auth server refusing this site's address, not a wrong password
    const down = ![400, 401, 422].includes(error?.status ?? 0)
    if (down) console.error('[login]', error?.code, error?.message)
    return down
      ? NextResponse.json({ error: 'Connexion indisponible. Réessayez dans un instant.' }, { status: 503 })
      : NextResponse.json({ error: 'Email ou mot de passe incorrect.' }, { status: 401 })
  }

  const profile = await findProfile(data.user.id)
  if (!profile) {
    await auth.signOut()
    return NextResponse.json({ error: 'Accès sur invitation uniquement.' }, { status: 403 })
  }
  return NextResponse.json({ ok: true, redirect: profile.role === 'admin' ? '/admin' : '/espace/agenda' })
}
