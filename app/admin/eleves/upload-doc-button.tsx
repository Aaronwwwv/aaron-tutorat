'use client'

import { useState, useRef } from 'react'
import { uploadDocument } from '@/lib/actions'
import { Upload, Loader2, Check } from 'lucide-react'

export function UploadDocButton({ studentId }: { studentId: string }) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'done'>('idle')
  const inputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setStatus('loading')
    setError(null)

    const form = new FormData()
    form.set('file', file)
    form.set('studentId', studentId)
    const result = await uploadDocument(form).catch(() => ({ error: 'L’envoi a échoué.' }))
    e.target.value = ''
    if (result.error) {
      setError(result.error)
      setStatus('idle')
      return
    }

    setStatus('done')
    setTimeout(() => setStatus('idle'), 3000)
  }

  return (
    <div className="text-right">
      <input ref={inputRef} type="file" accept=".pdf" className="hidden" onChange={handleFile} />
      <button
        onClick={() => inputRef.current?.click()}
        disabled={status === 'loading'}
        className="flex items-center gap-2 rounded-full border border-gold/40 px-4 py-2 text-xs text-gold transition-all hover:bg-gold hover:text-gold-foreground disabled:opacity-50"
      >
        {status === 'loading' && <Loader2 className="h-3 w-3 animate-spin" />}
        {status === 'done' && <Check className="h-3 w-3" />}
        {status === 'idle' && <Upload className="h-3 w-3" />}
        {status === 'done' ? 'Envoyé' : 'Envoyer un doc'}
      </button>
      {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
    </div>
  )
}
