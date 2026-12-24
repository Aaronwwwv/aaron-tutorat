import type { ReactNode } from 'react'
import { Navbar } from '@/components/navbar'
import { Backdrop } from '@/components/site/backdrop'
import { GlassButton } from '@/components/site/glass-button'

// Private pages: the public decor and menu, with their own links.
export function SpaceShell({ links, tag, children }: {
  links: { href: string; label: string }[]
  tag: string
  children: ReactNode
}) {
  return (
    <div className="relative isolate min-h-screen">
      <Backdrop />
      <Backdrop veil />
      <Navbar
        links={links}
        tag={tag}
        action={
          <form action="/api/auth/signout" method="POST">
            <GlassButton type="submit" className="glass-sm">Se déconnecter</GlassButton>
          </form>
        }
      />
      <main className="page-start-compact mx-auto max-w-6xl px-5 pb-28 md:px-8">{children}</main>
    </div>
  )
}
