import { query } from '@/lib/db'
import { requireAdminPage } from '@/lib/session'
import { plural } from '@/lib/utils'
import { UploadDocButton } from './upload-doc-button'
import { InviteStudentButton } from './invite-student-button'

export default async function ElevesPage() {
  await requireAdminPage()
  const students = await query<{ id: string; email: string; full_name: string | null; bookings: number; documents: number }>(
    `select p.id, p.email, p.full_name,
       (select count(*)::int from bookings b where b.student_id = p.id and b.status = 'confirmed') as bookings,
       (select count(*)::int from documents d where d.student_id = p.id) as documents
     from profiles p where p.role = 'student' order by p.full_name`,
  )

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-6">
        <h1 className="font-serif text-3xl text-foreground md:text-4xl">
          {students.length ? plural(students.length, 'élève') : 'Aucun élève pour l’instant'}
        </h1>
        <InviteStudentButton />
      </div>
      <ul className="mt-12 divide-y divide-gold/15">
        {students.map((s) => (
          <li key={s.id} className="flex flex-col gap-5 py-7 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h2 className="break-words font-serif text-2xl text-foreground">{s.full_name ?? s.email}</h2>
              {s.full_name && <p className="mt-1 break-words text-sm text-foreground/80">{s.email}</p>}
              <p className="mt-2 text-sm text-gold">
                {plural(s.bookings, 'séance')}, {plural(s.documents, 'document')}
              </p>
            </div>
            <UploadDocButton studentId={s.id} />
          </li>
        ))}
      </ul>
    </>
  )
}
