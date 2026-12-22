import Link from 'next/link'
import { CalendarDays, Users } from 'lucide-react'

export default function AdminHomePage() {
  return (
    <div className="max-w-4xl">
      <h1 className="font-serif text-3xl text-foreground">Vue globale</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Agenda et élèves
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <Link
          href="/admin/agenda"
          className="rounded-xl border border-border bg-card px-6 py-8 transition-colors hover:border-gold/40"
        >
          <CalendarDays className="h-6 w-6 text-gold" />
          <p className="mt-4 font-medium text-foreground">Agenda</p>
          <p className="mt-1 text-sm text-muted-foreground">Gère tes disponibilités de la semaine.</p>
        </Link>
        <Link
          href="/admin/eleves"
          className="rounded-xl border border-border bg-card px-6 py-8 transition-colors hover:border-gold/40"
        >
          <Users className="h-6 w-6 text-gold" />
          <p className="mt-4 font-medium text-foreground">Élèves</p>
          <p className="mt-1 text-sm text-muted-foreground">Invitations, fiches élèves et documents.</p>
        </Link>
      </div>
    </div>
  )
}