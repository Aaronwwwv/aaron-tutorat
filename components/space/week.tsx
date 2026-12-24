'use client'

import type { ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { GlassButton } from '@/components/site/glass-button'
import { SLOT_COUNT, addDays, formatSlot, formatWeek, weekDays } from '@/lib/week'
import { cn } from '@/lib/utils'

const DAY_LABELS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

export function WeekHeader({ weekStart, onChange, children }: {
  weekStart: Date
  onChange: (d: Date) => void
  children?: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div className="max-w-xl">
        <h1 className="font-serif text-3xl text-foreground md:text-4xl" suppressHydrationWarning>{formatWeek(weekStart)}</h1>
        {children}
      </div>
      <div className="flex gap-4">
        <GlassButton className="glass-round" label="Semaine précédente" onClick={() => onChange(addDays(weekStart, -7))}>
          <ChevronLeft className="h-5 w-5" />
        </GlassButton>
        <GlassButton className="glass-round" label="Semaine suivante" onClick={() => onChange(addDays(weekStart, 7))}>
          <ChevronRight className="h-5 w-5" />
        </GlassButton>
      </div>
    </div>
  )
}

export function Legend({ items }: { items: { state: 'free' | 'short' | 'busy' | 'lesson'; label: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-foreground/80">
      {items.map((i) => (
        <li key={i.state} className="flex items-center gap-2.5">
          <span className="w-7 overflow-hidden rounded" aria-hidden="true">
            <span className="slot !h-4" data-state={i.state} />
          </span>
          {i.label}
        </li>
      ))}
    </ul>
  )
}

// Drawn only once the week is loaded: the server does not know the visitor's time zone.
export function WeekGrid({ weekStart, ready, busy, className, dayAction, renderSlot }: {
  weekStart: Date
  ready: boolean
  busy: boolean
  className: string
  dayAction?: (day: Date, index: number, label: ReactNode) => ReactNode
  renderSlot: (day: Date, dayIndex: number, slot: number) => ReactNode
}) {
  if (!ready) return <p className="mt-6 min-h-[820px] text-sm text-foreground/80" role="status">Chargement…</p>
  const today = new Date().toDateString()
  return (
    <div className={cn('week mt-6', className)} aria-busy={busy}>
      <div className="pt-[60px]" aria-hidden="true">
        {Array.from({ length: SLOT_COUNT / 2 }, (_, h) => (
          <p key={h} className="h-[54px] text-xs leading-none text-foreground/80">{formatSlot(h * 2)}</p>
        ))}
      </div>
      {weekDays(weekStart).map((day, i) => {
        const label = (
          <span className={cn('flex h-[60px] flex-col items-center justify-center text-foreground', day.toDateString() === today && 'text-gold')}>
            <span className="text-xs">{DAY_LABELS[i]}</span>
            <span className="font-serif text-xl leading-tight">{day.getDate()}</span>
          </span>
        )
        return (
          <div key={i}>
            {dayAction ? dayAction(day, i, label) : label}
            <div className="overflow-hidden rounded-xl">
              {Array.from({ length: SLOT_COUNT }, (_, slot) => renderSlot(day, i, slot))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
