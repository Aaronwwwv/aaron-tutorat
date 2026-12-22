'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Loader2 } from 'lucide-react'

export function BookSlotButton({ slotId, studentId }: { slotId: string; studentId: string }) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'done'>('idle')

  async function handleClick() {
    setStatus('loading')
    const supabase = createClient()
    await supabase.from('bookings').insert({ availability_id: slotId, student_id: studentId, status: 'pending' })
    setStatus('done')
  }

  if (status === 'done') return <span className="text-xs text-gold">Demande envoyée ✓</span>

  return (
    <button
      onClick={handleClick}
      disabled={status === 'loading'}
      className="rounded-full border border-gold/40 px-4 py-1.5 text-xs text-gold transition-all hover:bg-gold hover:text-gold-foreground disabled:opacity-50"
    >
      {status === 'loading' ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Demander'}
    </button>
  )
}
