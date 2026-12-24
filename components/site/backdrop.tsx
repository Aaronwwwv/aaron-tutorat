'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef, type CSSProperties } from 'react'
import { cn } from '@/lib/utils'

// Each line is set to the same width; em is its natural width in em of the title font.
const WORDS: Record<string, { text: string; em: number }[]> = {
  '/': [{ text: 'MATHS', em: 3.58 }, { text: 'PHYSIQUE', em: 5.12 }],
  '/methode': [{ text: 'MÉTHODE', em: 5.21 }],
  '/tarifs': [{ text: 'TARIFS', em: 3.5 }],
  '/stage-intensif': [{ text: 'STAGE', em: 3.22 }],
  '/reserver': [{ text: 'RÉSERVER', em: 5.5 }],
  '/connexion': [{ text: 'ESPACE', em: 3.8 }],
  '/invitation': [{ text: 'BIENVENUE', em: 5.75 }],
  '/admin': [{ text: 'ADMIN', em: 3.44 }],
  '/admin/agenda': [{ text: 'AGENDA', em: 4.16 }],
  '/admin/eleves': [{ text: 'ÉLÈVES', em: 3.76 }],
  '/espace/agenda': [{ text: 'AGENDA', em: 4.16 }],
  '/espace/seances': [{ text: 'SÉANCES', em: 4.5 }],
  '/espace/documents': [{ text: 'DOCUMENTS', em: 6.5 }],
}
// Pages people come back to for work: the scene sits higher, so the content shows at once.
const COMPACT = /^\/(admin|espace|connexion|invitation)/

// Three planes rendered in Blender: the wall, the page word, then the table with
// its solids. The letters stand behind the table and sink as you scroll.
// With veil, the same scene is drawn again over the top of the page, so the content
// fades out before it reaches the menu while the decor stays visible behind it.
export function Backdrop({ veil = false }: { veil?: boolean }) {
  const pathname = usePathname()
  const root = useRef<HTMLDivElement | null>(null)
  const word = WORDS[pathname] ?? WORDS['/']

  useEffect(() => {
    const el = root.current
    if (!el) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0

    const update = () => {
      frame = 0
      const p = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.7)))
      el.style.setProperty('--dim', String(p))
      el.style.setProperty('--p', still ? '0' : String(p))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [pathname])

  const plane = (name: string) => (
    <picture>
      <source media="(max-aspect-ratio: 4/5)" srcSet={`/decor/${name}-tall.webp`} />
      <img src={`/decor/${name}-wide.webp`} alt="" className={`scene-plane scene-${name}`} />
    </picture>
  )
  const lines = word.map((l) => (
    <span key={l.text} style={{ '--em': l.em } as CSSProperties}>{l.text}</span>
  ))

  return (
    <div ref={root} className={cn('scene', veil && 'scene-veil', COMPACT.test(pathname) && 'scene-compact')} aria-hidden="true">
      {plane('back')}
      <div className="scene-word">
        <div key={pathname} className="scene-rise">{lines}</div>
      </div>
      {plane('front')}
      <div className="scene-floor" />
      <div className="scene-dim" />
      <div className="scene-shade" />
    </div>
  )
}
