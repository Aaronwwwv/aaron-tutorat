'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface ScrollRevealProps {
  children: ReactNode
  className?: string
  delay?: number
  as?: 'div' | 'section' | 'li' | 'article'
}

type RevealState = 'below' | 'visible' | 'above'

// Replays every time the block comes back on screen, from the side it left by.
export function ScrollReveal({
  children,
  className,
  delay = 0,
  as: Tag = 'div',
}: ScrollRevealProps) {
  const ref = useRef<HTMLElement | null>(null)
  const [state, setState] = useState<RevealState>('below')

  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (typeof IntersectionObserver === 'undefined') {
      setState('visible')
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1]
        if (entry.intersectionRatio >= 0.12) {
          setState('visible')
        } else if (!entry.isIntersecting) {
          // Reset only once fully off screen, and away from it, so it never flickers.
          setState(entry.boundingClientRect.top < 0 ? 'above' : 'below')
        }
      },
      { threshold: [0, 0.12] },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <Tag
      ref={ref as never}
      className={cn('reveal', state === 'visible' && 'is-visible', state === 'above' && 'is-above', className)}
      style={{ transitionDelay: state === 'visible' ? `${delay}ms` : '0ms' }}
    >
      {children}
    </Tag>
  )
}
