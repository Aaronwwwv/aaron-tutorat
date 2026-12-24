import { GlassButton } from '@/components/site/glass-button'
import { query } from '@/lib/db'
import { requireAdminPage } from '@/lib/session'
import { plural } from '@/lib/utils'

export default async function AdminHomePage() {
  await requireAdminPage()
  const [n] = await query<{ students: number; documents: number; hours: number }>(
    `select (select count(*)::int from profiles where role = 'student') as students,
       (select count(*)::int from documents) as documents,
       (select coalesce(sum(extract(epoch from ends_at - starts_at)) / 3600, 0)::float from availabilities
        where not is_available and starts_at >= now() and starts_at < now() + interval '7 days') as hours`,
  )
  const rows = [
    { title: 'Agenda', href: '/admin/agenda', fact: `${n.hours.toLocaleString('fr-FR')} h bloquées sur les 7 prochains jours` },
    { title: 'Élèves', href: '/admin/eleves', fact: `${plural(n.students, 'élève')}, ${plural(n.documents, 'document')}` },
  ]

  return (
    <>
      <h1 className="sr-only">Admin</h1>
      <div className="space-y-14 md:space-y-16">
        {rows.map((r) => (
          <section key={r.href} className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="font-serif text-4xl text-foreground md:text-5xl">{r.title}</h2>
              <p className="mt-3 text-foreground/80">{r.fact}</p>
            </div>
            <GlassButton href={r.href} className="self-start md:self-auto">Ouvrir</GlassButton>
          </section>
        ))}
      </div>
    </>
  )
}
