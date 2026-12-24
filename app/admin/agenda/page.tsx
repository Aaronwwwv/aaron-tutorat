import { query } from '@/lib/db'
import { requireAdminPage } from '@/lib/session'
import { AdminAgenda } from './admin-agenda'

export default async function AdminAgendaPage() {
  await requireAdminPage()
  const students = await query<{ id: string; name: string }>(
    `select id, coalesce(full_name, email) as name from profiles where role = 'student' order by 2`,
  )
  return <AdminAgenda students={students} />
}
