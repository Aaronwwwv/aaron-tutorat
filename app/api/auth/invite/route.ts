import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { hashToken, newToken } from '@/lib/invitations'
import { denyUnlessAdmin } from '@/lib/session'
import { escapeHtml } from '@/lib/utils'

export async function POST(request: Request) {
  const denied = await denyUnlessAdmin()
  if (denied) return denied

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const full_name = typeof body.full_name === 'string' ? body.full_name.trim() : ''
  if (!email) return NextResponse.json({ error: 'Email requis.' }, { status: 400 })

  if (!process.env.BREVO_API_KEY || !process.env.CONTACT_EMAIL) {
    return NextResponse.json({ error: 'BREVO_API_KEY ou CONTACT_EMAIL manquante dans .env.local' }, { status: 500 })
  }

  const [existing] = await query('select 1 from profiles where email = $1', [email])
  if (existing) return NextResponse.json({ error: 'Cette personne a déjà un compte.' }, { status: 409 })

  const token = newToken()
  await query(
    `insert into invitations (token_hash, email, full_name, expires_at) values ($1, $2, $3, now() + interval '24 hours')`,
    [hashToken(token), email, full_name || null],
  )
  const inviteUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/invitation#token=${token}`

  const brevoRes = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'accept': 'application/json',
      'content-type': 'application/json',
      'api-key': process.env.BREVO_API_KEY,
    },
    body: JSON.stringify({
      sender: { name: 'Aaron, cours particuliers', email: process.env.CONTACT_EMAIL },
      to: [{ email, name: full_name || email }],
      subject: 'Votre invitation, Aaron Tutorat',
      htmlContent: `
        <h2>Bienvenue chez Aaron Tutorat</h2>
        <p>Bonjour${full_name ? ' ' + escapeHtml(full_name) : ''},</p>
        <p>Aaron vous invite à créer votre espace élève sur Aaron Tutorat.</p>
        <p>Cliquez sur le lien ci-dessous pour choisir votre mot de passe et accéder à votre agenda :</p>
        <p><a href="${inviteUrl}">Créer mon compte</a></p>
        <p>Ce lien expire dans 24 heures.</p>
        <p>Aaron</p>
      `,
    }),
  })

  if (!brevoRes.ok) {
    const errText = await brevoRes.text()
    console.error('[invite] erreur Brevo:', brevoRes.status, errText)
    return NextResponse.json({ error: "Erreur lors de l'envoi de l'email." }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}