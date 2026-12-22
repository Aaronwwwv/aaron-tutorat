'use client'
import { useState, useEffect, useCallback } from 'react'
import { listUnavailable } from '@/lib/actions'
import { ChevronLeft, ChevronRight, Loader2, MessageCircle } from 'lucide-react'

const AARON_PHONE = process.env.NEXT_PUBLIC_WHATSAPP_PHONE ?? ''
const START_HOUR = 8
const END_HOUR = 22
const SLOT_COUNT = (END_HOUR - START_HOUR) * 2
const SESSION_SLOTS = 3 // 1h30 = 3 × 30 min
const DAY_LABELS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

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
function formatDateLong(date: Date): string {
  return date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}
function buildBookingMessage(date: Date, slot: number): string {
  return `Bonjour Aaron, je souhaite réserver le créneau du ${formatDateLong(date)} de ${formatSlot(slot)} à ${formatSlot(slot + SESSION_SLOTS)} (1h30). Est-ce que ça vous convient ?`
}
function openContactApp(date: Date, slot: number) {
  const message = buildBookingMessage(date, slot)
  const encoded = encodeURIComponent(message)
  const phoneDigits = AARON_PHONE.replace(/\D/g, '')
  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)
  if (isMobile) window.location.href = `https://wa.me/${phoneDigits}?text=${encoded}`
  else window.open(`https://wa.me/${phoneDigits}?text=${encoded}`, '_blank')
}

export default function AgendaPage() {
  const [weekStart, setWeekStart] = useState(() => getMonday(new Date()))
  const [unavailable, setUnavailable] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart)
    d.setDate(d.getDate() + i)
    return d
  })

  const fetchWeek = useCallback(async () => {
    setLoading(true)
    const weekEnd = new Date(weekStart)
    weekEnd.setDate(weekEnd.getDate() + 7)
    const data = await listUnavailable(weekStart.toISOString(), weekEnd.toISOString()).catch(() => null)
    if (!data) { setFailed(true); return }

    const set = new Set<string>()
    for (const row of data) {
      const rs = new Date(row.starts_at).getTime()
      const re = new Date(row.ends_at).getTime()
      for (let di = 0; di < 7; di++) {
        for (let s = 0; s < SLOT_COUNT; s++) {
          const t = slotStart(days[di], s).getTime()
          if (t >= rs && t < re) set.add(slotKey(days[di], s))
        }
      }
    }
    setUnavailable(set)
    setLoading(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekStart])

  useEffect(() => { fetchWeek() }, [fetchWeek])

  const now = new Date()

  return (
    <div className="max-w-6xl">
      <h1 className="font-serif text-3xl text-foreground">Agenda</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Cliquez sur un début de créneau de 1h30 disponible pour envoyer une demande de réservation par WhatsApp.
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
        <span className="flex items-center gap-2"><span className="h-3 w-6 rounded bg-gold/80" /> Début de créneau 1h30 disponible</span>
        <span className="flex items-center gap-2"><span className="h-3 w-6 rounded bg-gold/15" /> Disponible mais trop court</span>
        <span className="flex items-center gap-2"><span className="h-3 w-6 rounded bg-muted/60" /> Indisponible ou passé</span>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border border-border bg-card">
        {failed ? (
          <p className="py-20 text-center text-sm text-destructive">L’agenda n’a pas pu être chargé. Actualisez la page.</p>
        ) : loading ? (
          <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Chargement…
          </div>
        ) : (
          <div className="min-w-[640px]">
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
                  const isUnavailable = unavailable.has(key)
                  const isPast = slotStart(day, slot) <= now
                  const fits =
                    slot + SESSION_SLOTS <= SLOT_COUNT &&
                    !unavailable.has(slotKey(day, slot + 1)) &&
                    !unavailable.has(slotKey(day, slot + 2))
                  const isBookable = !isUnavailable && !isPast && fits

                  if (isUnavailable || isPast) {
                    return (
                      <div key={key} className="m-0.5 min-h-[22px] rounded-md border border-border/50 bg-muted/40" />
                    )
                  }
                  if (!isBookable) {
                    return (
                      <div
                        key={key}
                        title="Disponible mais trop court pour une séance d'1h30"
                        className="m-0.5 min-h-[22px] rounded-md border border-gold/10 bg-gold/10"
                      />
                    )
                  }
                  return (
                    <button
                      key={key}
                      onClick={() => openContactApp(day, slot)}
                      title={`Réserver 1h30 : ${formatSlot(slot)} → ${formatSlot(slot + SESSION_SLOTS)}`}
                      className="group relative m-0.5 flex min-h-[22px] items-center justify-center rounded-md border border-gold/20 bg-gold/25 transition-all hover:border-gold/50 hover:bg-gold/45"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-gold opacity-0 transition-opacity group-hover:opacity-100" />
                    </button>
                  )
                })}
              </div>
            ))}
          </div>
        )}
      </div>
      <p className="mt-4 text-xs text-muted-foreground">
        La réservation s&apos;effectue par message WhatsApp. Aaron confirme ensuite le créneau.
      </p>
    </div>
  )
}