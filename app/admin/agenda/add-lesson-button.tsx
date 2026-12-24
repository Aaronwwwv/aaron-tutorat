'use client'

import { useRef, useState, type FormEvent } from 'react'
import { Loader2, Plus } from 'lucide-react'
import { GlassButton } from '@/components/site/glass-button'
import { Sheet } from '@/components/space/sheet'
import { addLesson } from '@/lib/actions'
import { SLOT_COUNT, addDays, formatSlot, slotStart } from '@/lib/week'

const DURATIONS = [{ slots: 2, label: '1 h' }, { slots: 3, label: '1 h 30' }, { slots: 4, label: '2 h' }, { slots: 6, label: '3 h' }]

function dateValue(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function AddLessonButton({ students, weekStart, onAdded }: {
  students: { id: string; name: string }[]
  weekStart: Date
  onAdded: (day: Date) => void
}) {
  const sheet = useRef<HTMLDialogElement | null>(null)
  const [date, setDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function open() {
    const today = new Date()
    const thisWeek = today >= weekStart && today < addDays(weekStart, 7)
    setDate(dateValue(thisWeek ? today : weekStart))
    setError(null)
    sheet.current?.showModal()
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const day = new Date(`${date}T00:00`)
    const slot = Number(form.get('slot'))
    const end = slot + Number(form.get('duration'))
    if (end > SLOT_COUNT) return setError('La séance doit finir à 22:00 au plus tard.')
    setLoading(true)
    setError(null)
    const result = await addLesson(String(form.get('student')), slotStart(day, slot).toISOString(), slotStart(day, end).toISOString())
      .catch(() => ({ error: 'La séance n’a pas pu être enregistrée.' }))
    setLoading(false)
    if (result.error) return setError(result.error)
    sheet.current?.close()
    onAdded(day)
  }

  return (
    <>
      <GlassButton className="glass-sm" onClick={open}><Plus className="h-4 w-4" /> Ajouter une séance</GlassButton>
      <Sheet ref={sheet} title="Ajouter une séance">
        {students.length ? (
          <form onSubmit={onSubmit} className="mt-6 space-y-5">
            <label className="block">
              <span className="mb-2 block text-sm text-foreground/80">Élève</span>
              <select name="student" className="form-input">
                {students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-2 block text-sm text-foreground/80">Date</span>
              <input name="date" type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="form-input" />
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label className="block">
                <span className="mb-2 block text-sm text-foreground/80">Début</span>
                <select name="slot" className="form-input" defaultValue={20}>
                  {Array.from({ length: SLOT_COUNT - 1 }, (_, s) => <option key={s} value={s}>{formatSlot(s)}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="mb-2 block text-sm text-foreground/80">Durée</span>
                <select name="duration" className="form-input" defaultValue={3}>
                  {DURATIONS.map((d) => <option key={d.slots} value={d.slots}>{d.label}</option>)}
                </select>
              </label>
            </div>
            {error && (
              <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>
            )}
            <GlassButton type="submit" disabled={loading} className="w-full">
              {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Enregistrement…</> : 'Enregistrer'}
            </GlassButton>
          </form>
        ) : (
          <div className="mt-6 space-y-6">
            <p className="text-foreground/80">Aucun élève n’a encore créé son compte.</p>
            <GlassButton href="/admin/eleves" className="w-full">Inviter un élève</GlassButton>
          </div>
        )}
      </Sheet>
    </>
  )
}
