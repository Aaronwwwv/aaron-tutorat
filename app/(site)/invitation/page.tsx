'use client'
import { GlassButton } from '@/components/site/glass-button'
import { useState, useEffect } from 'react'
import { Loader2 } from 'lucide-react'

export default function InvitationPage() {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [token, setToken] = useState<string | null | undefined>(undefined)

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
    <section className="page-start-compact pb-28">
      <div className="mx-auto max-w-md px-5">
        <h1 className="font-serif text-4xl text-foreground md:text-5xl">Mon mot de passe</h1>
        <p className="mt-3 text-foreground/80">
          {token === null
            ? 'Ce lien d’invitation est incomplet. Demandez à Aaron de vous en renvoyer un.'
            : 'Choisissez un mot de passe pour ouvrir votre espace.'}
        </p>
      <form onSubmit={onSubmit} className="mt-8 space-y-5">
        <label className="block">
          <span className="mb-2 block text-sm text-foreground/80">Mot de passe</span>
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
          <span className="mb-2 block text-sm text-foreground/80">Confirmer le mot de passe</span>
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
      </div>
    </section>
  )
}
