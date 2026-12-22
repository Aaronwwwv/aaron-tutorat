'use client'
import { useState } from 'react'
import { UserPlus, Loader2, X } from 'lucide-react'

export function InviteStudentButton() {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(false)

    const form = new FormData(e.currentTarget)
    const email = form.get('email') as string
    const full_name = form.get('full_name') as string

    const res = await fetch('/api/auth/invite', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, full_name }),
    })
    const payload = await res.json()

    if (!res.ok) {
      setError(payload.error ?? "Erreur lors de l'envoi.")
      setLoading(false)
      return
    }

    setSuccess(true)
    setLoading(false)
    setTimeout(() => {
      setOpen(false)
      setSuccess(false)
      window.location.reload()
    }, 1500)
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-medium text-gold-foreground transition-all hover:brightness-110"
      >
        <UserPlus className="h-4 w-4" />
        Inviter un élève
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-border bg-card p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl text-foreground">Inviter un élève</h2>
              <button
                onClick={() => setOpen(false)}
                className="rounded-full p-1 text-muted-foreground hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              L'élève recevra un email pour créer son mot de passe et accéder à son espace.
            </p>
            <form onSubmit={onSubmit} className="mt-5 space-y-4">
              <label className="block">
                <span className="mb-2 block text-sm text-muted-foreground">Nom complet</span>
                <input name="full_name" className="form-input" placeholder="Jean Dupont" />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm text-muted-foreground">Email *</span>
                <input
                  name="email"
                  type="email"
                  required
                  className="form-input"
                  placeholder="jean@exemple.fr"
                />
              </label>
              {error && (
                <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                  {error}
                </p>
              )}
              {success && (
                <p className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600">
                  Invitation envoyée ✓
                </p>
              )}
              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-medium text-gold-foreground transition-all hover:brightness-110 disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Envoi…
                  </>
                ) : (
                  "Envoyer l'invitation"
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  )
}