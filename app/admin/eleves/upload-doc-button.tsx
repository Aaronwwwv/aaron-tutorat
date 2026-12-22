'use client'

import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Upload, Loader2, Check } from 'lucide-react'

export function UploadDocButton({ studentId, studentName }: { studentId: string; studentName: string }) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'done'>('idle')
  const inputRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setStatus('loading')

    // Upload to Supabase Storage
    const path = `${studentId}/${Date.now()}_${file.name}`
    const { data: uploaded, error } = await supabase.storage
      .from('documents')
      .upload(path, file)

    if (error || !uploaded) { setStatus('idle'); return }

    const { data: { publicUrl } } = supabase.storage.from('documents').getPublicUrl(path)

    // Save record in documents table
    await supabase.from('documents').insert({
      student_id: studentId,
      title: file.name.replace(/\.[^/.]+$/, ''),
      file_url: publicUrl,
    })

    setStatus('done')
    setTimeout(() => setStatus('idle'), 3000)
  }

  return (
    <>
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
    </>
  )
}
