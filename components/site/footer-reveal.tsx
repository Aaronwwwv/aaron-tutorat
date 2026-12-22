'use client'

import { useEffect, useRef, type ReactNode } from 'react'

// Pins the end of the page so the footer rises over it as a blurred band, then
// lets the page stretch and spring back past its end (Studio effect E20).
const PULL = { factor: 0.25, max: 160, scale: 9, release: 140 }

export function FooterReveal({ children, footer }: { children: ReactNode; footer: ReactNode }) {
  const main = useRef<HTMLElement | null>(null)
  const band = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const m = main.current
    const b = band.current
    if (!m || !b) return
    const scenes = document.querySelectorAll<HTMLElement>('.scene')
    let frame = 0
    let bandHeight = 1
    let pull = 0
    let timer = 0

    const update = () => {
      frame = 0
      const left = document.documentElement.scrollHeight - window.innerHeight - window.scrollY
      const p = Math.min(1, Math.max(0, 1 - left / bandHeight))
      scenes.forEach((s) => s.style.setProperty('--shade', String(p * 0.45)))
    }
    const measure = () => {
      // keep room for the band, so it never covers the last button
      m.style.paddingBottom = `${b.offsetHeight + 24}px`
      m.style.top = `${Math.min(0, window.innerHeight - m.offsetHeight)}px`
      bandHeight = Math.max(1, b.offsetHeight)
      update()
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    const spring = () => {
      pull = 0
      m.style.transition = b.style.transition = 'transform 900ms cubic-bezier(0.16, 1, 0.3, 1)'
      m.style.transform = b.style.transform = ''
    }
    const onWheel = (e: WheelEvent) => {
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
      if (e.deltaY <= 0 || e.ctrlKey || !atEnd) return
      const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY
      pull = Math.min(PULL.max, pull + dy * PULL.factor)
      const y = Math.sqrt(pull) * PULL.scale
      m.style.transition = b.style.transition = 'transform 120ms ease-out'
      b.style.transform = `translateY(${-y}px)`
      m.style.transform = `translateY(${-y * 0.55}px)`
      window.clearTimeout(timer)
      timer = window.setTimeout(spring, PULL.release)
    }

    const observer = new ResizeObserver(measure)
    observer.observe(m)
    observer.observe(b)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', measure)
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.addEventListener('wheel', onWheel, { passive: true })
    }
    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(timer)
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', measure)
      window.removeEventListener('wheel', onWheel)
    }
  }, [])

  return (
    <>
      <main ref={main} className="sticky flex-1">
        {children}
      </main>
      <div ref={band} className="footer-band relative z-20">
        {footer}
      </div>
    </>
  )
}
