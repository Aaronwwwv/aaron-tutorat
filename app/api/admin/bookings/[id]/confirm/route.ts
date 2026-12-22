import { NextResponse } from 'next/server'
import { transaction } from '@/lib/db'
import { denyUnlessAdmin } from '@/lib/session'

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await denyUnlessAdmin()
  if (denied) return denied
  const { id } = await params

  const found = await transaction(async (db) => {
    // The slot comes from the booking itself, never from the form.
    const { rows } = await db.query(
      `update bookings set status = 'confirmed' where id::text = $1 returning availability_id`, [id])
    if (!rows[0]) return false
    const slot = rows[0].availability_id
    await db.query('update availabilities set is_available = false where id = $1', [slot])
    // Refuse the other pending requests on the same slot
    await db.query(
      `update bookings set status = 'refused' where availability_id = $1 and status = 'pending' and id::text <> $2`, [slot, id])
    return true
  })
  if (!found) return NextResponse.json({ error: 'Réservation introuvable.' }, { status: 404 })

  // 303: the browser follows with a GET instead of posting again to /admin
  return NextResponse.redirect(new URL('/admin', req.url), 303)
}
