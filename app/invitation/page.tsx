'use client'
import { GlassButton } from '@/components/site/glass-button'
import { useState, useEffect } from 'react'
import { Lock, Loader2 } from 'lucide-react'
import { ScrollReveal } from '@/components/scroll-reveal'

export default function InvitationPage() {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [token, setToken] = useState<string | null>(null)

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
    if (password.length < 8) {
      setError('Le mot de passe doit faire au moins 8 caractères.')
      setLoading(false)
      return
    }
    if (password !== confirm) {
      setError('Les mots de passe ne correspondent pas.')
      setLoading(false)
      return
    }

    const res = await fetch('/api/auth/accept', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, password }),
    })
    if (!res.ok) {
      const payload = await res.json().catch(() => null)
      setError(payload?.error ?? 'Le compte n’a pas pu être créé.')
      setLoading(false)
      return
    }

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
                minLength={8}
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
                minLength={8}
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