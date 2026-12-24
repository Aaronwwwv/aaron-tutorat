'use server'

import { revalidatePath } from 'next/cache'
import { query, transaction } from '@/lib/db'
import { getProfile } from '@/lib/session'

export type Slot = { id: string; starts_at: string; ends_at: string }
const MAX_PDF = 4 * 1024 * 1024 // Vercel refuses bodies above 4.5 MB

async function signedIn() {
  const profile = await getProfile()
  if (!profile) throw new Error('Non authentifié.')
  return profile
}
async function admin() {
  const profile = await signedIn()
  if (profile.role !== 'admin') throw new Error('Accès refusé.')
}

export async function listUnavailable(from: string, to: string): Promise<Slot[]> {
  await signedIn()
  const rows = await query<{ id: string; starts_at: Date; ends_at: Date }>(
    'select id, starts_at, ends_at from availabilities where not is_available and starts_at >= $1 and starts_at < $2',
    [new Date(from), new Date(to)],
  )
  return rows.map((r) => ({ id: r.id, starts_at: r.starts_at.toISOString(), ends_at: r.ends_at.toISOString() }))
}

export async function saveUnavailable(removed: string[], added: { starts_at: string; ends_at: string }[]) {
  await admin()
  await transaction(async (db) => {
    if (removed.length) {
      // never drop a lesson with its slot: that goes through removeLesson
      await db.query(
        `delete from availabilities a where id = any($1::uuid[])
         and not exists (select 1 from bookings b where b.availability_id = a.id and b.status = 'confirmed')`,
        [removed],
      )
    }
    if (added.length) {
      await db.query(
        'insert into availabilities (starts_at, ends_at) select * from unnest($1::timestamptz[], $2::timestamptz[])',
        [added.map((r) => new Date(r.starts_at)), added.map((r) => new Date(r.ends_at))],
      )
    }
  })
}

export type Lesson = Slot & { students: { booking: string; name: string }[] }

// The admin's week: plain blocked slots on one side, lessons on the other.
export async function listWeek(from: string, to: string): Promise<{ blocked: Slot[]; lessons: Lesson[] }> {
  await admin()
  const rows = await query<{ id: string; starts_at: Date; ends_at: Date; students: Lesson['students'] | null }>(
    `select a.id, a.starts_at, a.ends_at,
       json_agg(json_build_object('booking', b.id, 'name', coalesce(p.full_name, p.email)) order by p.full_name)
         filter (where b.id is not null) as students
     from availabilities a
     left join bookings b on b.availability_id = a.id and b.status = 'confirmed'
     left join profiles p on p.id = b.student_id
     where not a.is_available and a.starts_at >= $1 and a.starts_at < $2
     group by a.id`,
    [new Date(from), new Date(to)],
  )
  const slot = (r: (typeof rows)[number]) => ({ id: r.id, starts_at: r.starts_at.toISOString(), ends_at: r.ends_at.toISOString() })
  return {
    blocked: rows.filter((r) => !r.students).map(slot),
    lessons: rows.flatMap((r) => (r.students ? [{ ...slot(r), students: r.students }] : [])),
  }
}

export async function addLesson(studentId: string, startsAt: string, endsAt: string): Promise<{ error?: string }> {
  await admin()
  const start = new Date(startsAt)
  const end = new Date(endsAt)
  if (!(end > start)) return { error: 'Horaire invalide.' }
  return transaction(async (db) => {
    const { rows } = await db.query<{ id: string; same: boolean; taken: boolean }>(
      `select a.id, a.starts_at = $1 and a.ends_at = $2 as same, bool_or(b.student_id::text = $3) as taken
       from availabilities a join bookings b on b.availability_id = a.id and b.status = 'confirmed'
       where a.starts_at < $2 and a.ends_at > $1 group by a.id`,
      [start, end, studentId],
    )
    if (rows.some((r) => r.taken)) return { error: 'Cet élève a déjà une séance à cette heure.' }
    if (rows.some((r) => !r.same)) return { error: 'Une autre séance est déjà prévue sur ce créneau.' }
    // same hours as an existing lesson: the student joins the group
    const slot = rows[0]?.id
      ?? (await db.query('insert into availabilities (starts_at, ends_at) values ($1, $2) returning id', [start, end])).rows[0].id
    await db.query(`insert into bookings (availability_id, student_id, status) values ($1, $2, 'confirmed')`, [slot, studentId])
    return {}
  })
}

export async function removeLesson(bookingId: string) {
  await admin()
  await transaction(async (db) => {
    const { rows } = await db.query('delete from bookings where id::text = $1 returning availability_id', [bookingId])
    if (!rows[0]) return
    // the slot is free again once its last student is gone
    await db.query(
      `delete from availabilities a where id = $1 and not exists (select 1 from bookings b where b.availability_id = a.id)`,
      [rows[0].availability_id],
    )
  })
}

export async function requestSlot(slotId: string) {
  const profile = await signedIn()
  await query('insert into bookings (availability_id, student_id) values ($1, $2)', [slotId, profile.id])
}

export async function uploadDocument(form: FormData): Promise<{ error?: string }> {
  await admin()
  const file = form.get('file')
  const studentId = form.get('studentId')
  if (!(file instanceof File) || typeof studentId !== 'string') return { error: 'Fichier manquant.' }
  if (file.size > MAX_PDF) return { error: 'PDF trop lourd (4 Mo maximum).' }
  const bytes = Buffer.from(await file.arrayBuffer())
  if (bytes.subarray(0, 5).toString() !== '%PDF-') return { error: 'Ce fichier n’est pas un PDF.' }
  await query('insert into documents (student_id, title, file) values ($1, $2, $3)', [
    studentId,
    file.name.replace(/\.[^/.]+$/, ''),
    bytes,
  ])
  revalidatePath('/admin/eleves')
  return {}
}
