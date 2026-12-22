import { createClient } from '@/lib/supabase/server'
import { UploadDocButton } from './upload-doc-button'
import { InviteStudentButton } from './invite-student-button'
import { Users } from 'lucide-react'

export default async function ElevesPage() {
  const supabase = await createClient()
  const { data: students } = await supabase
    .from('profiles')
    .select('*, bookings(count), documents(count)')
    .eq('role', 'student')
    .order('full_name')

  return (
    <div className="max-w-4xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-foreground">Élèves</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Documents et historique de chaque élève.
          </p>
        </div>
        <InviteStudentButton />
      </div>

      <section className="mt-10">
        {!students?.length ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card py-16 text-center">
            <Users className="h-8 w-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Aucun élève pour l'instant.</p>
          </div>
        ) : (
          <ul className="space-y-4">
            {students.map((s) => (
              <li key={s.id} className="rounded-xl border border-border bg-card px-6 py-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-foreground">{s.full_name ?? 'Sans nom'}</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">{s.email}</p>
                    <div className="mt-3 flex gap-4 text-xs text-muted-foreground">
                      <span>{s.bookings?.[0]?.count ?? 0} séance(s)</span>
                      <span>{s.documents?.[0]?.count ?? 0} document(s)</span>
                    </div>
                  </div>
                  <UploadDocButton studentId={s.id} studentName={s.full_name ?? s.email} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}