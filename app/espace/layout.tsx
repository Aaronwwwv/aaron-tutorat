import type { ReactNode } from 'react'
import { SpaceShell } from '@/components/space/shell'
import { requireProfile } from '@/lib/session'

const links = [
  { href: '/espace/agenda', label: 'Agenda' },
  { href: '/espace/seances', label: 'Séances' },
  { href: '/espace/documents', label: 'Documents' },
]

export default async function EspaceLayout({ children }: { children: ReactNode }) {
  const profile = await requireProfile()
  return <SpaceShell links={links} tag={profile.full_name ?? 'Mon espace'}>{children}</SpaceShell>
}
