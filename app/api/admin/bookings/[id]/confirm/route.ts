import { requireAdmin } from '@/lib/supabase/require-admin'
import { NextResponse } from 'next/server'

function failed(step: string, message: string) {
  console.error(`[confirm] ${step}:`, message)
  return NextResponse.json({ error: 'La confirmation a échoué.' }, { status: 500 })
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { supabase, denied } = await requireAdmin()
  if (denied) return denied

  // The slot comes from the booking itself, never from the form.
  const { data: booking, error } = await supabase
    .from('bookings')
    .update({ status: 'confirmed' })
    .eq('id', id)
    .select('availability_id')
    .maybeSingle()
  if (error) return failed('booking', error.message)
  if (!booking) return NextResponse.json({ error: 'Réservation introuvable.' }, { status: 404 })

  const slot = await supabase
    .from('availabilities')
    .update({ is_available: false })
    .eq('id', booking.availability_id)
  if (slot.error) return failed('slot', slot.error.message)

  // Refuse the other pending requests on the same slot
  const others = await supabase
    .from('bookings')
    .update({ status: 'refused' })
    .eq('availability_id', booking.availability_id)
    .eq('status', 'pending')
    .neq('id', id)
  if (others.error) return failed('others', others.error.message)

  // 303: the browser follows with a GET instead of posting again to /admin
  return NextResponse.redirect(new URL('/admin', req.url), 303)
}
