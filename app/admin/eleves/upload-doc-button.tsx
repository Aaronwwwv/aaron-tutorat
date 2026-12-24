'use client'

import { useState, useRef } from 'react'
import { GlassButton } from '@/components/site/glass-button'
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
    <div className="shrink-0 sm:text-right">
      <input ref={inputRef} type="file" accept=".pdf" className="hidden" onChange={handleFile} />
      <GlassButton onClick={() => inputRef.current?.click()} disabled={status === 'loading'} className="glass-sm">
        {status === 'loading' && <Loader2 className="h-4 w-4 animate-spin" />}
        {status === 'done' && <Check className="h-4 w-4" />}
        {status === 'idle' && <Upload className="h-4 w-4" />}
        {status === 'done' ? 'Envoyé' : 'Envoyer un PDF'}
      </GlassButton>
      {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
    </div>
  )
}
