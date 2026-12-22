import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { BookOpen } from 'lucide-react'

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })
}
function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
}

export default async function SeancesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/connexion')

  const { data: bookings } = await supabase
    .from('bookings')
    .select('*, availabilities(starts_at, ends_at)')
    .eq('student_id', user.id)
    .eq('status', 'confirmed')
    .lt('availabilities.starts_at', new Date().toISOString())
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-3xl">
      <h1 className="font-serif text-3xl text-foreground">Mes séances</h1>
      <p className="mt-2 text-sm text-muted-foreground">Historique de vos séances passées.</p>

      <section className="mt-10">
        {!bookings?.length ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card py-16 text-center">
            <BookOpen className="h-8 w-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Aucune séance pour l'instant.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {bookings.map((b) => (
              <li key={b.id} className="rounded-xl border border-border bg-card px-5 py-4">
                <p className="text-sm font-medium text-foreground capitalize">
                  {formatDate(b.availabilities.starts_at)}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {formatTime(b.availabilities.starts_at)} → {formatTime(b.availabilities.ends_at)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
