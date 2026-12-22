import Link from 'next/link'

const links = [
  { href: '/methode', label: 'Méthode' },
  { href: '/tarifs', label: 'Tarifs' },
  { href: '/stage-intensif', label: 'Stage intensif' },
  { href: '/reserver', label: 'Réserver' },
  { href: '/connexion', label: 'Mon espace' },
]

export function Footer() {
  return (
    <footer className="bg-background/45 backdrop-blur-lg">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-5 pb-4 pt-5 md:flex-row md:items-end md:justify-between md:px-8">
        <div>
          <p className="font-serif text-3xl text-foreground">Aaron</p>
          <p className="mt-1 text-sm text-foreground/80">Maths et physique-chimie, du collège au post-bac</p>
          <p className="mt-3 text-xs text-foreground/70">© {new Date().getFullYear()} Aaron Dinguirard</p>
        </div>
        <nav className="flex flex-wrap gap-x-7 gap-y-3" aria-label="Pied de page">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-sm text-foreground/80 transition-colors hover:text-gold">
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  )
}
