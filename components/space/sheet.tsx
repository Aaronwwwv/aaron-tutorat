'use client'

import { useId, type ReactNode, type RefObject } from 'react'
import { X } from 'lucide-react'

// Native dialog: Escape, focus and the page behind are handled by the browser.
export function Sheet({ ref, title, children }: { ref: RefObject<HTMLDialogElement | null>; title: string; children: ReactNode }) {
  const id = useId()
  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby={id}
      onMouseDown={(e) => e.target === e.currentTarget && ref.current?.close()}
    >
      <div className="flex items-center justify-between gap-4">
        <h2 id={id} className="font-serif text-3xl text-foreground">{title}</h2>
        <button
          type="button"
          onClick={() => ref.current?.close()}
          aria-label="Fermer"
          className="-mr-3 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-foreground/80 transition-colors hover:text-gold"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      {children}
    </dialog>
  )
}
