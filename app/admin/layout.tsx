import type { ReactNode } from 'react'
import { SpaceShell } from '@/components/space/shell'
import { requireAdminPage } from '@/lib/session'

const links = [
  { href: '/admin', label: 'Accueil' },
  { href: '/admin/agenda', label: 'Agenda' },
  { href: '/admin/eleves', label: 'Élèves' },
]

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdminPage()
  return <SpaceShell links={links} tag="Admin">{children}</SpaceShell>
}
