import { query } from '@/lib/db'
import { requireProfile } from '@/lib/session'
import { BookOpen } from 'lucide-react'

function formatDate(date: Date) {
  return date.toLocaleDateString('fr-FR', {
    timeZone: 'Europe/Paris',
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })
}
function formatTime(date: Date) {
  return date.toLocaleTimeString('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit' })
}

export default async function SeancesPage() {
  const profile = await requireProfile()
  const bookings = await query<{ id: string; starts_at: Date; ends_at: Date }>(
    `select b.id, a.starts_at, a.ends_at from bookings b join availabilities a on a.id = b.availability_id
     where b.student_id = $1 and b.status = 'confirmed' and a.starts_at < now() order by a.starts_at desc`,
    [profile.id],
  )

  return (
    <div className="max-w-3xl">
      <h1 className="font-serif text-3xl text-foreground">Mes séances</h1>
      <p className="mt-2 text-sm text-muted-foreground">Historique de vos séances passées.</p>

      <section className="mt-10">
        {!bookings.length ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card py-16 text-center">
            <BookOpen className="h-8 w-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Aucune séance pour l'instant.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {bookings.map((b) => (
              <li key={b.id} className="rounded-xl border border-border bg-card px-5 py-4">
                <p className="text-sm font-medium text-foreground capitalize">
                  {formatDate(b.starts_at)}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {formatTime(b.starts_at)} → {formatTime(b.ends_at)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
