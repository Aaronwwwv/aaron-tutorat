import { createClient } from '@supabase/supabase-js'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const { email, full_name } = await request.json()

  if (!email) {
    return NextResponse.json({ error: 'Email requis.' }, { status: 400 })
  }

  console.log('[invite] invitation demandée pour:', email)

  // 1. Vérifier que l'appelant est bien admin
  const cookieStore = await cookies()
  const supabaseUser = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll() },
        setAll() { /* lecture seule */ },
      },
    },
  )

  const { data: { user }, error: authError } = await supabaseUser.auth.getUser()
  if (authError || !user) {
    return NextResponse.json({ error: 'Non authentifié.' }, { status: 401 })
  }

  const { data: profile } = await supabaseUser
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') {
    return NextResponse.json({ error: 'Accès refusé.' }, { status: 403 })
  }

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json({ error: 'Clé service_role manquante dans .env.local' }, { status: 500 })
  }

  if (!process.env.BREVO_API_KEY || !process.env.CONTACT_EMAIL) {
    return NextResponse.json({ error: 'BREVO_API_KEY ou CONTACT_EMAIL manquante dans .env.local' }, { status: 500 })
  }

  // 2. Générer le lien d'invitation SANS envoyer d'email (on va l'envoyer nous-mêmes)
  const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } },
  )

  const { data: linkData, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
    type: 'invite',
    email,
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/invitation`,
      data: { full_name: full_name || '', role: 'student' },
    },
  })

  if (linkError) {
    console.error('[invite] erreur generateLink:', linkError.message)
    return NextResponse.json({ error: linkError.message }, { status: 400 })
  }

  const tokenHash = linkData.properties?.hashed_token
  if (!tokenHash) {
    return NextResponse.json({ error: 'Impossible de générer le lien d\'invitation.' }, { status: 500 })
  }
  const inviteUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/invitation?token=${encodeURIComponent(tokenHash)}`

  console.log('[invite] lien généré, envoi via Brevo...')

  // 3. Envoyer l'email directement via l'API Brevo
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
        <p>Bonjour${full_name ? ' ' + full_name : ''},</p>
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

  console.log('[invite] email envoyé avec succès à:', email)
  return NextResponse.json({ ok: true })
}