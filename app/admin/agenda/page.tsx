'use client'
import { useState, useEffect, useCallback, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react'

const START_HOUR = 8
const END_HOUR = 22
const SLOT_COUNT = (END_HOUR - START_HOUR) * 2 // 28 demi-heures
const DAY_LABELS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

type Row = { id: string; starts_at: string; ends_at: string }

function getMonday(d: Date): Date {
  const date = new Date(d)
  const day = date.getDay()
  const diff = day === 0 ? -6 : 1 - day
  date.setDate(date.getDate() + diff)
  date.setHours(0, 0, 0, 0)
  return date
}
function slotStart(day: Date, slot: number): Date {
  const d = new Date(day)
  d.setHours(START_HOUR + Math.floor(slot / 2), (slot % 2) * 30, 0, 0)
  return d
}
function slotKey(day: Date, slot: number): string {
  return `${day.getFullYear()}-${day.getMonth()}-${day.getDate()}-${slot}`
}
function formatSlot(slot: number): string {
  const h = START_HOUR + Math.floor(slot / 2)
  const m = (slot % 2) * 30
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}
function formatWeekRange(weekStart: Date): string {
  const weekEnd = new Date(weekStart)
  weekEnd.setDate(weekEnd.getDate() + 6)
  const opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }
  return `${weekStart.toLocaleDateString('fr-FR', opts)} au ${weekEnd.toLocaleDateString('fr-FR', opts)}`
}

export default function AdminAgendaPage() {
  const [weekStart, setWeekStart] = useState(() => getMonday(new Date()))
  const [loading, setLoading] = useState(true)
  const [, force] = useState(0)
  const coverRef = useRef<Map<string, Row>>(new Map())
  const paintRef = useRef<null | { mode: 'block' | 'free' }>(null)
  const pendingDeletes = useRef<Set<string>>(new Set())
  const pendingInserts = useRef<{ starts_at: string; ends_at: string }[]>([])

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart)
    d.setDate(d.getDate() + i)
    return d
  })

  const fetchWeek = useCallback(async () => {
    setLoading(true)
    const supabase = createClient()
    const weekEnd = new Date(weekStart)
    weekEnd.setDate(weekEnd.getDate() + 7)
    const { data } = await supabase
      .from('availabilities')
      .select('id, starts_at, ends_at')
      .eq('is_available', false)
      .gte('starts_at', weekStart.toISOString())
      .lt('starts_at', weekEnd.toISOString())

    const map = new Map<string, Row>()
    for (const row of data ?? []) {
      const rs = new Date(row.starts_at).getTime()
      const re = new Date(row.ends_at).getTime()
      for (let di = 0; di < 7; di++) {
        for (let s = 0; s < SLOT_COUNT; s++) {
          const t = slotStart(days[di], s).getTime()
          if (t >= rs && t < re) map.set(slotKey(days[di], s), row)
        }
      }
    }
    coverRef.current = map
    setLoading(false)
    force((x) => x + 1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekStart])

  useEffect(() => { fetchWeek() }, [fetchWeek])

  function addCoverForRange(rs: Date, re: Date, id: string) {
    for (let di = 0; di < 7; di++) {
      for (let s = 0; s < SLOT_COUNT; s++) {
        const t = slotStart(days[di], s).getTime()
        if (t >= rs.getTime() && t < re.getTime()) {
          coverRef.current.set(slotKey(days[di], s), { id, starts_at: rs.toISOString(), ends_at: re.toISOString() })
        }
      }
    }
  }

  function applyCell(day: Date, slot: number, mode: 'block' | 'free') {
    const key = slotKey(day, slot)
    const cover = coverRef.current
    const cs = slotStart(day, slot)
    const ce = slotStart(day, slot + 1)

    if (mode === 'block') {
      if (cover.has(key)) return
      pendingInserts.current.push({ starts_at: cs.toISOString(), ends_at: ce.toISOString() })
      cover.set(key, { id: `new:${cs.getTime()}`, starts_at: cs.toISOString(), ends_at: ce.toISOString() })
    } else {
      const row = cover.get(key)
      if (!row) return
      if (row.id.startsWith('new:')) {
        pendingInserts.current = pendingInserts.current.filter(
          (i) => !(i.starts_at === row.starts_at && i.ends_at === row.ends_at),
        )
      } else {
        pendingDeletes.current.add(row.id)
      }
      const rs = new Date(row.starts_at)
      const re = new Date(row.ends_at)
      for (const [k, r] of [...cover]) if (r.id === row.id) cover.delete(k)
      if (rs < cs) {
        pendingInserts.current.push({ starts_at: rs.toISOString(), ends_at: cs.toISOString() })
        addCoverForRange(rs, cs, `new:${rs.getTime()}`)
      }
      if (ce < re) {
        pendingInserts.current.push({ starts_at: ce.toISOString(), ends_at: re.toISOString() })
        addCoverForRange(ce, re, `new:${ce.getTime()}`)
      }
    }
    force((x) => x + 1)
  }

  async function commit() {
  const dels = [...pendingDeletes.current]
  const ins = [...pendingInserts.current]
  pendingDeletes.current = new Set()
  pendingInserts.current = []
  if (!dels.length && !ins.length) return
  const supabase = createClient()
  if (dels.length) {
    const { error } = await supabase.from('availabilities').delete().in('id', dels)
    if (error) console.error('[agenda admin] erreur delete:', error.message)
  }
  if (ins.length) {
    const { error } = await supabase.from('availabilities').insert(
      ins.map((r) => ({ ...r, is_available: false })),
    )
    if (error) console.error('[agenda admin] erreur insert:', error.message)
  }
  await fetchWeek()
}

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (!paintRef.current) return
      const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null
      const cell = el?.closest('[data-slotkey]') as HTMLElement | null
      if (!cell) return
      applyCell(days[Number(cell.dataset.day)], Number(cell.dataset.slot), paintRef.current.mode)
    }
    const up = () => {
      if (paintRef.current) {
        paintRef.current = null
        commit()
      }
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekStart])

  return (
    <div className="max-w-6xl">
      <h1 className="font-serif text-3xl text-foreground">Agenda</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Maintenez et glissez sur les cases pour griser (ou libérer) plusieurs créneaux de 30 min d'un coup.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={() => { const p = new Date(weekStart); p.setDate(p.getDate() - 7); setWeekStart(p) }}
          className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm text-muted-foreground transition-colors hover:border-gold/40 hover:text-foreground"
        >
          <ChevronLeft className="h-4 w-4" /> Semaine préc.
        </button>
        <p className="font-serif text-lg text-foreground capitalize">{formatWeekRange(weekStart)}</p>
        <button
          onClick={() => { const n = new Date(weekStart); n.setDate(n.getDate() + 7); setWeekStart(n) }}
          className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm text-muted-foreground transition-colors hover:border-gold/40 hover:text-foreground"
        >
          Semaine suiv. <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-6 flex flex-wrap gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-2"><span className="h-3 w-6 rounded bg-gold/80" /> Disponible</span>
        <span className="flex items-center gap-2"><span className="h-3 w-6 rounded bg-muted" /> Indisponible</span>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border border-border bg-card">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Chargement…
          </div>
        ) : (
          <div className="min-w-[640px] select-none">
            <div className="grid grid-cols-[56px_repeat(7,1fr)] border-b border-border">
              <div className="p-2" />
              {days.map((d, i) => (
                <div key={i} className="border-l border-border p-2 text-center">
                  <p className="text-xs font-medium text-muted-foreground">{DAY_LABELS[i]}</p>
                  <p className="mt-0.5 text-sm text-foreground">{d.getDate()}</p>
                </div>
              ))}
            </div>
            {Array.from({ length: SLOT_COUNT }, (_, slot) => (
              <div key={slot} className="grid grid-cols-[56px_repeat(7,1fr)] border-b border-border last:border-b-0">
                <div className="flex items-center justify-end pr-2 text-[10px] text-muted-foreground">
                  {formatSlot(slot)}
                </div>
                {days.map((day, dayIndex) => {
                  const key = slotKey(day, slot)
                  const isUnavailable = coverRef.current.has(key)
                  return (
                    <button
                      key={key}
                      data-slotkey={key}
                      data-day={dayIndex}
                      data-slot={slot}
                      style={{ touchAction: 'none' }}
                      onPointerDown={(e) => {
                        e.preventDefault()
                        const mode = coverRef.current.has(key) ? 'free' : 'block'
                        paintRef.current = { mode }
                        applyCell(day, slot, mode)
                      }}
                      title={isUnavailable ? 'Glisser pour libérer' : 'Glisser pour griser'}
                      className={`relative m-0.5 min-h-[22px] rounded-md border transition-all ${
                        isUnavailable
                          ? 'border-border bg-muted/80'
                          : 'border-gold/20 bg-gold/25 hover:bg-gold/40'
                      }`}
                    />
                  )
                })}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}