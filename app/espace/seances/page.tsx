import { query } from '@/lib/db'
import { requireProfile } from '@/lib/session'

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
     where b.student_id = $1 and b.status = 'confirmed' order by a.starts_at`,
    [profile.id],
  )

  const now = new Date()
  const groups = [
    { title: 'À venir', lessons: bookings.filter((b) => b.ends_at >= now) },
    { title: 'Passées', lessons: bookings.filter((b) => b.ends_at < now).reverse() },
  ].filter((g) => g.lessons.length)

  return (
    <>
      <h1 className={bookings.length ? 'sr-only' : 'font-serif text-3xl text-foreground md:text-4xl'}>
        {bookings.length ? 'Séances' : 'Aucune séance pour l’instant'}
      </h1>
      <div className="space-y-16">
        {groups.map((g) => (
          <section key={g.title}>
            <h2 className="font-serif text-3xl text-foreground md:text-4xl">{g.title}</h2>
            <ul className="mt-6 divide-y divide-gold/15">
              {g.lessons.map((b) => (
                <li key={b.id} className="flex flex-col gap-1 py-6 sm:flex-row sm:items-baseline sm:justify-between">
                  <p className="font-serif text-2xl text-foreground first-letter:uppercase">{formatDate(b.starts_at)}</p>
                  <p className="text-gold">{formatTime(b.starts_at)} à {formatTime(b.ends_at)}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}
