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
    if (removed.length) await db.query('delete from availabilities where id = any($1::uuid[])', [removed])
    if (added.length) {
      await db.query(
        'insert into availabilities (starts_at, ends_at) select * from unnest($1::timestamptz[], $2::timestamptz[])',
        [added.map((r) => new Date(r.starts_at)), added.map((r) => new Date(r.ends_at))],
      )
    }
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
