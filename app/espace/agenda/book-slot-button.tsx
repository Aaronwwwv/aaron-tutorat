'use client'

import { useState } from 'react'
import { requestSlot } from '@/lib/actions'
import { Loader2 } from 'lucide-react'

export function BookSlotButton({ slotId }: { slotId: string }) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'done'>('idle')

  async function handleClick() {
    setStatus('loading')
    await requestSlot(slotId).then(() => setStatus('done'), () => setStatus('idle'))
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
