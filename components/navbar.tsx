'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'
import { Menu, X } from 'lucide-react'
import { GlassButton } from '@/components/site/glass-button'
import { cn } from '@/lib/utils'

type NavLink = { href: string; label: string }

const siteLinks: NavLink[] = [
  { href: '/', label: 'Accueil' },
  { href: '/methode', label: 'Méthode' },
  { href: '/tarifs', label: 'Tarifs' },
  { href: '/stage-intensif', label: 'Stage intensif' },
  { href: '/reserver', label: 'Réserver' },
]

export function Navbar({
  links = siteLinks,
  tag = 'Cours particuliers',
  action = <GlassButton href="/connexion" className="glass-sm">Mon espace</GlassButton>,
}: {
  links?: NavLink[]
  tag?: string
  action?: ReactNode
}) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  return (
    <header
      className="fixed inset-x-0 top-0 z-50"
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 md:px-8">
        <Link href="/" className="group flex items-center gap-2" aria-label="Accueil">
          <span className="font-serif text-xl tracking-tight text-foreground">
            Aaron
          </span>
          <span className="h-4 w-px bg-gold/60" aria-hidden="true" />
          <span className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            {tag}
          </span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {links.map((link) => {
            const active =
              link.href === '/' || link.href === '/admin'
                ? pathname === link.href
                : pathname.startsWith(link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'relative text-sm transition-colors',
                  active
                    ? 'text-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {link.label}
                <span
                  className={cn(
                    'absolute -bottom-1.5 left-0 h-px bg-gold transition-all duration-300',
                    active ? 'w-full' : 'w-0',
                  )}
                  aria-hidden="true"
                />
              </Link>
            )
          })}
          {action}
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex h-10 w-10 items-center justify-center text-foreground md:hidden"
          aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile menu */}
      <div
        className={cn(
          'overflow-hidden bg-background/95 backdrop-blur-xl transition-[max-height] duration-500 md:hidden',
          open ? 'max-h-96' : 'max-h-0',
        )}
      >
        <div className="flex flex-col gap-1 px-5 py-4">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-md px-3 py-3 text-base text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
          <div className="mt-3 px-3">{action}</div>
        </div>
      </div>
    </header>
  )
}
