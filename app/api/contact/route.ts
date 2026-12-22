import { NextResponse } from 'next/server'

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  if (!body) return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 })

  const { name, email, phone, level, subject, message } = body as Record<string, string>

  if (!name || !email) {
    return NextResponse.json({ error: 'Nom et email sont requis.' }, { status: 400 })
  }

  const apiKey = process.env.BREVO_API_KEY
  const contactEmail = process.env.CONTACT_EMAIL
  if (!apiKey || !contactEmail) {
    return NextResponse.json({ error: 'Configuration email manquante.' }, { status: 500 })
  }

  const brevoRes = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      'api-key': apiKey,
    },
    body: JSON.stringify({
      sender: { name: 'Site Aaron Tutorat', email: contactEmail },
      to: [{ email: contactEmail, name: 'Aaron' }],
      replyTo: { email, name },
      subject: `Demande de cours, ${name}`,
      htmlContent: `
        <h2>Nouvelle demande de cours</h2>
        <p><strong>Nom :</strong> ${escapeHtml(name)}</p>
        <p><strong>Email :</strong> ${escapeHtml(email)}</p>
        <p><strong>Téléphone :</strong> ${escapeHtml(phone || 'non renseigné')}</p>
        <p><strong>Niveau :</strong> ${escapeHtml(level || 'non renseigné')}</p>
        <p><strong>Matière :</strong> ${escapeHtml(subject || 'non renseigné')}</p>
        <p><strong>Message :</strong></p>
        <p>${escapeHtml(message || 'aucun message')}</p>
      `,
    }),
  })

  if (!brevoRes.ok) {
    const err = await brevoRes.text()
    console.error('[contact] erreur Brevo:', brevoRes.status, err)
    return NextResponse.json({ error: 'Erreur lors de l’envoi. Réessayez plus tard.' }, { status: 500 })
  }

  console.log('[contact] demande reçue de:', email)
  return NextResponse.json({ ok: true })
}