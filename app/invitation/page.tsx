'use client'
import { GlassButton } from '@/components/site/glass-button'
import { useState, useEffect } from 'react'
import { createBrowserClient } from '@supabase/ssr'
import { Lock, Loader2 } from 'lucide-react'
import { ScrollReveal } from '@/components/scroll-reveal'

export default function InvitationPage() {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [token, setToken] = useState<string | null>(null)

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  useEffect(() => {
    const url = new URL(window.location.href)
    const t =
      url.searchParams.get('token') ??
      new URLSearchParams(url.hash.replace(/^#/, '')).get('token')
    setToken(t)
  }, [])

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const form = new FormData(e.currentTarget)
    const password = form.get('password') as string
    const confirm = form.get('confirm') as string

    if (!token) {
      setError("Lien d'invitation invalide ou manquant.")
      setLoading(false)
      return
    }
    if (password.length < 6) {
      setError('Le mot de passe doit faire au moins 6 caractères.')
      setLoading(false)
      return
    }
    if (password !== confirm) {
      setError('Les mots de passe ne correspondent pas.')
      setLoading(false)
      return
    }

    // 1. Valide le token d'invitation → crée la session de l'élève
    const { error: otpError } = await supabase.auth.verifyOtp({
      token_hash: token,
      type: 'invite',
    })
    if (otpError) {
      setError(otpError.message)
      setLoading(false)
      return
    }

    // 2. Définit le mot de passe choisi
    const { error: updateError } = await supabase.auth.updateUser({ password })
    if (updateError) {
      setError(updateError.message)
      setLoading(false)
      return
    }

    // 3. Déconnecte et renvoie vers la connexion
    await supabase.auth.signOut()
    window.location.href = '/connexion?invite=ok'
  }

  return (
    <section className="relative flex min-h-screen items-center pt-24">
      <div className="mx-auto w-full max-w-md px-5">
        <ScrollReveal className="rounded-2xl border border-border bg-card p-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/30 text-gold">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="mt-6 font-serif text-3xl text-foreground">Bienvenue !</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Choisissez un mot de passe pour accéder à votre espace élève.
          </p>

          {!token && (
            <div className="mt-6 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-600">
              Lien d'invitation invalide ou expiré. Demandez à Aaron de vous renvoyer une invitation.
            </div>
          )}

          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            <label className="block">
              <span className="mb-2 block text-sm text-muted-foreground">Mot de passe</span>
              <input
                name="password"
                type="password"
                required
                minLength={6}
                className="form-input"
                placeholder="••••••••"
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm text-muted-foreground">Confirmer le mot de passe</span>
              <input
                name="confirm"
                type="password"
                required
                minLength={6}
                className="form-input"
                placeholder="••••••••"
              />
            </label>
            {error && (
              <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {error}
              </p>
            )}
            <GlassButton
              type="submit"
              disabled={loading || !token}
              className="w-full"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Création…
                </>
              ) : (
                'Créer mon compte'
              )}
            </GlassButton>
          </form>
        </ScrollReveal>
      </div>
    </section>
  )
}