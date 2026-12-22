import type { ReactNode } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { LogOut, CalendarDays, BookOpen, FileText } from 'lucide-react'

const navLinks = [
  { href: '/espace/agenda', label: 'Agenda', icon: CalendarDays },
  { href: '/espace/seances', label: 'Mes séances', icon: BookOpen },
  { href: '/espace/documents', label: 'Documents', icon: FileText },
]

export default async function EspaceLayout({ children }: { children: ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/connexion')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, email')
    .eq('id', user.id)
    .single()

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-border bg-card">
        <div className="flex h-16 items-center gap-2 border-b border-border px-6">
          <span className="font-serif text-lg text-foreground">Aaron</span>
          <span className="h-4 w-px bg-gold/60" />
          <span className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Mon espace</span>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-6">
          {navLinks.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-border p-4">
          <p className="px-3 text-xs text-muted-foreground truncate">{profile?.full_name ?? profile?.email}</p>
          <form action="/api/auth/signout" method="POST">
            <button
              type="submit"
              className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <LogOut className="h-4 w-4" />
              Se déconnecter
            </button>
          </form>
        </div>
      </aside>

      {/* Main */}
      <main className="ml-64 flex-1 p-8">{children}</main>
    </div>
  )
}
