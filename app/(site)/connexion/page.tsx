'use client'

import { GlassButton } from '@/components/site/glass-button'
import { useEffect, useState, type FormEvent } from 'react'
import { Loader2 } from 'lucide-react'

export default function ConnexionPage() {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [invited, setInvited] = useState(false)

  useEffect(() => {
    setInvited(new URLSearchParams(window.location.search).get('invite') === 'ok')
  }, [])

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
    <section className="page-start-compact pb-28">
      <div className="mx-auto max-w-md px-5">
        <h1 className="font-serif text-4xl text-foreground md:text-5xl">Connexion</h1>
        <p className="mt-3 text-foreground/80">
          {invited ? 'Votre compte est prêt, connectez-vous.' : 'L’accès se fait sur invitation.'}
        </p>
      <form onSubmit={onSubmit} className="mt-8 space-y-5">
        <label htmlFor="email" className="block">
          <span className="mb-2 block text-sm text-foreground/80">Email</span>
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
          <span className="mb-2 block text-sm text-foreground/80">Mot de passe</span>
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
      </div>
    </section>
  )
}
