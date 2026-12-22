import { requireAdmin } from '@/lib/supabase/require-admin'
import { NextResponse } from 'next/server'

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { supabase, denied } = await requireAdmin()
  if (denied) return denied

  const { data: booking, error } = await supabase
    .from('bookings')
    .update({ status: 'refused' })
    .eq('id', id)
    .select('id')
    .maybeSingle()
  if (error) {
    console.error('[refuse]', error.message)
    return NextResponse.json({ error: 'Le refus a échoué.' }, { status: 500 })
  }
  if (!booking) return NextResponse.json({ error: 'Réservation introuvable.' }, { status: 404 })

  return NextResponse.redirect(new URL('/admin', req.url), 303)
}
