'use client'

import { useState, useEffect, useCallback } from 'react'
import { Legend, WeekGrid, WeekHeader } from '@/components/space/week'
import { listUnavailable } from '@/lib/actions'
import { SLOT_COUNT, addDays, formatDay, formatSlot, getMonday, slotKey, slotStart, weekDays } from '@/lib/week'

const PHONE = (process.env.NEXT_PUBLIC_WHATSAPP_PHONE ?? '').replace(/\D/g, '')
const SESSION_SLOTS = 3 // 1 h 30

function bookingLink(day: Date, slot: number) {
  const message = `Bonjour Aaron, je souhaite réserver le créneau du ${formatDay(day)} ${day.getFullYear()} de ${formatSlot(slot)} à ${formatSlot(slot + SESSION_SLOTS)} (1h30). Est-ce que ça vous convient ?`
  return `https://wa.me/${PHONE}?text=${encodeURIComponent(message)}`
}
function openWhatsApp(url: string) {
  if (/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) window.location.href = url
  else window.open(url, '_blank', 'noopener')
}

export default function AgendaPage() {
  const [weekStart, setWeekStart] = useState(() => getMonday(new Date()))
  const [unavailable, setUnavailable] = useState<Set<string>>(new Set())
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(true)
  const [failed, setFailed] = useState(false)

  const fetchWeek = useCallback(async () => {
    setBusy(true)
    const data = await listUnavailable(weekStart.toISOString(), addDays(weekStart, 7).toISOString()).catch(() => null)
    setFailed(!data)
    if (!data) return

    const set = new Set<string>()
    for (const row of data) {
      const from = new Date(row.starts_at).getTime()
      const to = new Date(row.ends_at).getTime()
      for (const day of weekDays(weekStart)) {
        for (let s = 0; s < SLOT_COUNT; s++) {
          const t = slotStart(day, s).getTime()
          if (t >= from && t < to) set.add(slotKey(day, s))
        }
      }
    }
    setUnavailable(set)
    setBusy(false)
    setReady(true)
  }, [weekStart])

  useEffect(() => { fetchWeek() }, [fetchWeek])

  const now = new Date()

  return (
    <>
      <WeekHeader weekStart={weekStart} onChange={setWeekStart}>
        <p className="mt-3 text-foreground/80">
          Choisissez l’heure de début d’une séance de 1 h 30. WhatsApp s’ouvre avec le message déjà écrit, puis Aaron confirme.
        </p>
      </WeekHeader>
      <div className="mt-8">
        <Legend
          items={[
            { state: 'free', label: 'Disponible' },
            { state: 'short', label: 'Trop court pour 1 h 30' },
            { state: 'busy', label: 'Indisponible' },
          ]}
        />
      </div>
      {failed ? (
        <p role="alert" className="mt-10 min-h-[40svh] text-destructive">L’agenda n’a pas pu être chargé. Actualisez la page.</p>
      ) : (
        <WeekGrid
          weekStart={weekStart}
          ready={ready}
          busy={busy}
          className="week-book"
          renderSlot={(day, _, slot) => {
            const key = slotKey(day, slot)
            const hour = slot % 2 === 0 || undefined
            if (unavailable.has(key) || slotStart(day, slot) <= now) {
              return <div key={key} className="slot" data-state="busy" data-taken={unavailable.has(key) || undefined} data-hour={hour} />
            }
            const fits =
              slot + SESSION_SLOTS <= SLOT_COUNT &&
              !unavailable.has(slotKey(day, slot + 1)) &&
              !unavailable.has(slotKey(day, slot + 2))
            if (!fits) return <div key={key} className="slot" data-state="short" data-hour={hour} />
            const label = `${formatDay(day)}, ${formatSlot(slot)} à ${formatSlot(slot + SESSION_SLOTS)}`
            return (
              <button
                key={key}
                type="button"
                className="slot"
                data-state="free"
                data-hour={hour}
                title={label}
                aria-label={`Réserver ${label}`}
                onClick={() => openWhatsApp(bookingLink(day, slot))}
              />
            )
          }}
        />
      )}
    </>
  )
}
