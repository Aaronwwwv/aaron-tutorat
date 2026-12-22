'use client'
import { useState, type FormEvent } from 'react'
import { GlassButton } from '@/components/site/glass-button'
import { Loader2, CheckCircle2 } from 'lucide-react'

const LEVELS = ['Collège (6e → 3e)', 'Seconde', 'Première', 'Terminale', 'Post-bac']
const SUBJECTS = ['Mathématiques', 'Physique-chimie', 'Maths + physique-chimie']

export function BookingForm({
  defaultMessage,
}: {
  defaultMessage?: string
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const form = new FormData(e.currentTarget)
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(form.entries())),
    })
    const data = await res.json()
    if (!res.ok) {
      setError(data.error ?? 'Une erreur est survenue.')
      setLoading(false)
      return
    }
    setLoading(false)
    setSent(true)
  }

  if (sent) {
    return (
      <div className="text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-gold" />
        <h2 className="mt-4 font-serif text-2xl text-foreground">Demande envoyée</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Vous recevrez une réponse sous 24 heures.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <label className="block">
        <span className="mb-2 block text-sm text-foreground/80">Nom et prénom *</span>
        <input name="name" required className="form-input" placeholder="Jean Dupont" />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-sm text-foreground/80">Email *</span>
          <input name="email" type="email" required className="form-input" placeholder="moi@exemple.fr" />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm text-foreground/80">Téléphone</span>
          <input name="phone" type="tel" className="form-input" placeholder="06 12 34 56 78" />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-sm text-foreground/80">Niveau</span>
          <select name="level" className="form-input" defaultValue={LEVELS[0]}>
            {LEVELS.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-2 block text-sm text-foreground/80">Matière</span>
          <select name="subject" className="form-input" defaultValue={SUBJECTS[0]}>
            {SUBJECTS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="block">
        <span className="mb-2 block text-sm text-foreground/80">Mes objectifs et mes disponibilités</span>
        <textarea name="message" rows={4} defaultValue={defaultMessage} className="form-input" placeholder="Remise à niveau en maths avant la première, plutôt en soirée…" />
      </label>
      {error && (
        <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}
      <GlassButton type="submit" disabled={loading} className="w-full">
        {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Envoi…</> : 'Envoyer ma demande'}
      </GlassButton>
    </form>
  )
}