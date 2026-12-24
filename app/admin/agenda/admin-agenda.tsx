'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Legend, WeekGrid, WeekHeader } from '@/components/space/week'
import { GlassButton } from '@/components/site/glass-button'
import { Sheet } from '@/components/space/sheet'
import { listWeek, removeLesson, saveUnavailable, type Lesson, type Slot as Row } from '@/lib/actions'
import { SLOT_COUNT, addDays, formatDay, formatSlot, getMonday, slotKey, slotStart, weekDays } from '@/lib/week'
import { AddLessonButton } from './add-lesson-button'

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
}

export function AdminAgenda({ students }: { students: { id: string; name: string }[] }) {
  const [weekStart, setWeekStart] = useState(() => getMonday(new Date()))
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(true)
  const [failed, setFailed] = useState(false)
  const [, force] = useState(0)
  const lessonsRef = useRef<Map<string, Lesson>>(new Map()) // drawn over the blocked slots, never painted
  const detail = useRef<HTMLDialogElement | null>(null)
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const coverRef = useRef<Map<string, Row>>(new Map())
  const paintRef = useRef<null | { mode: 'block' | 'free' }>(null)
  const pendingDeletes = useRef<Set<string>>(new Set())
  const pendingInserts = useRef<{ starts_at: string; ends_at: string }[]>([])

  const painted = useRef(false) // the click that ends a mouse stroke must not count twice
  const days = weekDays(weekStart)

  const fetchWeek = useCallback(async () => {
    setBusy(true)
    const data = await listWeek(weekStart.toISOString(), addDays(weekStart, 7).toISOString()).catch(() => null)
    setFailed(!data)

    const fill = <T extends Row>(rows: T[]) => {
      const map = new Map<string, T>()
      for (const row of rows) {
        const rs = new Date(row.starts_at).getTime()
        const re = new Date(row.ends_at).getTime()
        for (const day of days) {
          for (let s = 0; s < SLOT_COUNT; s++) {
            const t = slotStart(day, s).getTime()
            if (t >= rs && t < re) map.set(slotKey(day, s), row)
          }
        }
      }
      return map
    }
    coverRef.current = fill(data?.blocked ?? [])
    lessonsRef.current = fill(data?.lessons ?? [])
    setBusy(false)
    setReady(true)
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
    setBusy(true)
    const saved = await saveUnavailable(dels, ins).then(() => true, () => false)
    await fetchWeek()
    if (!saved) setFailed(true)
  }

  async function cancel(booking: string) {
    setBusy(true)
    const removed = await removeLesson(booking).then(() => true, () => false)
    detail.current?.close()
    await fetchWeek()
    if (!removed) setFailed(true)
  }

  function toggleCell(day: Date, slot: number) {
    applyCell(day, slot, coverRef.current.has(slotKey(day, slot)) ? 'free' : 'block')
    commit()
  }
  function toggleDay(day: Date) {
    const slots = Array.from({ length: SLOT_COUNT }, (_, s) => s).filter((s) => !lessonsRef.current.has(slotKey(day, s)))
    const mode = slots.every((s) => coverRef.current.has(slotKey(day, s))) ? 'free' : 'block'
    for (const s of slots) applyCell(day, s, mode)
    commit()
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
    <>
      <WeekHeader weekStart={weekStart} onChange={setWeekStart} />
      <div className="mt-8 flex flex-wrap items-center justify-between gap-6">
        <Legend items={[{ state: 'free', label: 'Disponible' }, { state: 'busy', label: 'Bloqué' }, { state: 'lesson', label: 'Séance' }]} />
        <AddLessonButton
          students={students}
          weekStart={weekStart}
          onAdded={(day) => {
            const monday = getMonday(day)
            if (monday.getTime() === weekStart.getTime()) fetchWeek()
            else setWeekStart(monday)
          }}
        />
      </div>
      {failed && <p role="alert" className="mt-4 text-sm text-destructive">L’agenda n’a pas pu être chargé ou enregistré. Actualisez la page.</p>}

      <WeekGrid
        weekStart={weekStart}
        ready={ready}
        busy={busy}
        className="week-paint select-none"
        dayAction={(day, _, label) => (
          <button
            type="button"
            onClick={() => toggleDay(day)}
            aria-label={`Bloquer ou libérer toute la journée, ${formatDay(day)}`}
            title="Toute la journée"
            className="block w-full rounded-lg transition-colors hover:bg-gold/15"
          >
            {label}
          </button>
        )}
        renderSlot={(day, dayIndex, slot) => {
          const key = slotKey(day, slot)
          const taught = lessonsRef.current.get(key)
          if (taught) {
            const names = taught.students.map((s) => s.name).join(', ')
            const first = slot === 0 || lessonsRef.current.get(slotKey(day, slot - 1)) !== taught
            return (
              <button
                key={key}
                type="button"
                className="slot"
                data-state="lesson"
                data-first={first || undefined}
                aria-hidden={!first || undefined}
                tabIndex={first ? undefined : -1}
                title={names}
                aria-label={`Séance avec ${names}, ${formatDay(day)}, ${formatSlot(slot)}`}
                onClick={() => { setLesson(taught); detail.current?.showModal() }}
              >
                {first && names}
              </button>
            )
          }
          const blocked = coverRef.current.has(key)
          return (
            <button
              key={key}
              type="button"
              className="slot"
              data-state={blocked ? 'busy' : 'free'}
              data-hour={slot % 2 === 0 || undefined}
              data-slotkey={key}
              data-day={dayIndex}
              data-slot={slot}
              aria-pressed={blocked}
              aria-label={`${formatDay(day)}, ${formatSlot(slot)}`}
              // A mouse paints by dragging. A finger taps, so it can still scroll the page.
              onPointerDown={(e) => {
                painted.current = e.pointerType === 'mouse' && e.button === 0
                if (!painted.current) return
                e.preventDefault()
                const mode = blocked ? 'free' : 'block'
                paintRef.current = { mode }
                applyCell(day, slot, mode)
              }}
              onClick={(e) => {
                if (painted.current && e.detail !== 0) return
                toggleCell(day, slot)
              }}
            />
          )
        }}
      />

      <Sheet ref={detail} title="Séance">
        {lesson && (
          <>
            <p className="mt-3 text-foreground/80 first-letter:uppercase">
              {formatDay(new Date(lesson.starts_at))}, {formatTime(lesson.starts_at)} à {formatTime(lesson.ends_at)}
            </p>
            <ul className="mt-6 space-y-5">
              {lesson.students.map((s) => (
                <li key={s.booking} className="flex flex-wrap items-center justify-between gap-4">
                  <span className="min-w-0 break-words font-serif text-xl">{s.name}</span>
                  <GlassButton className="glass-sm" disabled={busy} onClick={() => cancel(s.booking)}>Supprimer</GlassButton>
                </li>
              ))}
            </ul>
          </>
        )}
      </Sheet>
    </>
  )
}
