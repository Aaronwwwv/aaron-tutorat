'use client'

import { useRef, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, UserPlus } from 'lucide-react'
import { GlassButton } from '@/components/site/glass-button'
import { Sheet } from '@/components/space/sheet'

export function InviteStudentButton() {
  const router = useRouter()
  const sheet = useRef<HTMLDialogElement | null>(null)
  const [status, setStatus] = useState<'idle' | 'loading' | 'sent'>('idle')
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    setStatus('loading')
    setError(null)
    const res = await fetch('/api/auth/invite', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    }).catch(() => null)
    if (!res?.ok) {
      const payload = await res?.json().catch(() => null)
      setError(payload?.error ?? 'L’invitation n’a pas pu être envoyée.')
      setStatus('idle')
      return
    }
    form.reset()
    setStatus('sent')
    router.refresh()
  }

  return (
    <>
      <GlassButton onClick={() => { setStatus('idle'); setError(null); sheet.current?.showModal() }}>
        <UserPlus className="h-4 w-4" /> Inviter un élève
      </GlassButton>

      <Sheet ref={sheet} title="Inviter un élève">
        <form onSubmit={onSubmit} className="mt-6 space-y-5">
          <label className="block">
            <span className="mb-2 block text-sm text-foreground/80">Nom complet</span>
            <input name="full_name" className="form-input" placeholder="Jean Dupont" />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm text-foreground/80">Email *</span>
            <input name="email" type="email" required className="form-input" placeholder="jean@exemple.fr" />
          </label>
          {error && (
            <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </p>
          )}
          {status === 'sent' && <p role="status" className="text-sm text-gold">Invitation envoyée, le lien est valable 24 heures.</p>}
          <GlassButton type="submit" disabled={status === 'loading'} className="w-full">
            {status === 'loading' ? <><Loader2 className="h-4 w-4 animate-spin" /> Envoi…</> : 'Envoyer l’invitation'}
          </GlassButton>
        </form>
      </Sheet>
    </>
  )
}
