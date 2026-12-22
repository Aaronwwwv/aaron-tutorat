import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { transaction } from '@/lib/db'
import { hashToken } from '@/lib/invitations'

type Invitation = { email: string; full_name: string | null; role: string }

export async function POST(request: Request) {
  const { token, password } = (await request.json().catch(() => ({}))) as Record<string, unknown>
  if (typeof token !== 'string' || typeof password !== 'string') {
    return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 })
  }
  if (password.length < 8 || password.length > 128) {
    return NextResponse.json({ error: 'Le mot de passe doit faire entre 8 et 128 caractères.' }, { status: 400 })
  }

  try {
    return await transaction(async (db) => {
      // The row stays locked: the same link cannot be used twice at once.
      const { rows } = await db.query<Invitation>(
        `update invitations set used_at = now()
         where token_hash = $1 and used_at is null and expires_at > now()
         returning email, full_name, role`,
        [hashToken(token)],
      )
      const invitation = rows[0]
      if (!invitation) {
        return NextResponse.json({ error: 'Lien invalide ou expiré. Demandez une nouvelle invitation.' }, { status: 400 })
      }

      // The email comes from the invitation, never from the visitor.
      const { data, error } = await auth.signUp.email({
        email: invitation.email,
        password,
        name: invitation.full_name || invitation.email,
      })
      // No session means the account was not created now: never link an existing one.
      if (error || !data?.user || !data.token) throw new Error(error?.message ?? 'compte non créé')

      await db.query('insert into profiles (id, email, full_name, role) values ($1, $2, $3, $4)', [
        data.user.id, invitation.email, invitation.full_name, invitation.role,
      ])
      await auth.signOut()
      return NextResponse.json({ ok: true })
    })
  } catch (e) {
    console.error('[invitation]', e instanceof Error ? e.message : e)
    return NextResponse.json({ error: 'Le compte n’a pas pu être créé. Contactez Aaron.' }, { status: 500 })
  }
}
