'use client'

import { GlassButton } from '@/components/site/glass-button'
import { useState, type FormEvent } from 'react'
import { Lock, Loader2 } from 'lucide-react'
import { ScrollReveal } from '@/components/scroll-reveal'

export default function ConnexionPage() {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const form = new FormData(e.currentTarget)
    const email = form.get('email') as string
    const password = form.get('password') as string

    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })

    const payload = await res.json()

    if (!res.ok) {
      setError(payload.error ?? 'Email ou mot de passe incorrect.')
      setLoading(false)
      return
    }

    window.location.href = payload.redirect
  }

  return (
    <section className="relative flex min-h-screen items-center pt-24">
      <div className="mx-auto w-full max-w-md px-5">
        <ScrollReveal className="rounded-2xl border border-border bg-card p-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/30 text-gold">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="mt-6 font-serif text-3xl text-foreground">Mon espace</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Accès sur invitation uniquement. Connectez-vous avec les identifiants reçus par email.
          </p>

          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            <label htmlFor="email" className="block">
              <span className="mb-2 block text-sm text-muted-foreground">Email</span>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                className="form-input"
                placeholder="vous@exemple.fr"
              />
            </label>
            <label htmlFor="password" className="block">
              <span className="mb-2 block text-sm text-muted-foreground">Mot de passe</span>
              <input
                id="password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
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
              disabled={loading}
              className="w-full"
            >
              {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Connexion…</> : 'Se connecter'}
            </GlassButton>
          </form>
        </ScrollReveal>
      </div>
    </section>
  )
}
