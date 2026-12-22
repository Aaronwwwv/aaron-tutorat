import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { denyUnlessAdmin } from '@/lib/session'

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await denyUnlessAdmin()
  if (denied) return denied

  const [booking] = await query(`update bookings set status = 'refused' where id::text = $1 returning id`, [(await params).id])
  if (!booking) return NextResponse.json({ error: 'Réservation introuvable.' }, { status: 404 })

  return NextResponse.redirect(new URL('/admin', req.url), 303)
}
