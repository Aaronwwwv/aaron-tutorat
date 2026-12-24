'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { attachGlass } from '@/lib/glass-lens'
import { cn } from '@/lib/utils'

// Rests just under the label, so the text stays readable on hover.
const HOVER_LEVEL = 0.33
const FULL = 1.12
const NAV_DELAY = 480

type Props = {
  children: ReactNode
  className?: string
  href?: string
  type?: 'button' | 'submit'
  disabled?: boolean
  onClick?: () => void
  label?: string // for a button that only shows an icon
}

// Clear glass that bends the page behind it. A liquid rises slowly while the
// cursor rests on it, leans with the cursor, and fills it on click.
export function GlassButton({ children, className, href, type = 'button', disabled, onClick, label }: Props) {
  const router = useRouter()
  const root = useRef<HTMLElement | null>(null)
  const bend = useRef<HTMLElement | null>(null)
  const relief = useRef<HTMLCanvasElement | null>(null)
  const canvas = useRef<HTMLCanvasElement | null>(null)
  const sim = useRef({ level: 0, target: 0, speed: 0, slope: 0, slopeV: 0, lean: 0, frame: 0, last: 0, time: 0 })
  const navTimer = useRef(0)
  const still = useRef(false)

  useEffect(() => {
    const el = root.current
    if (!el || !bend.current || !relief.current) return
    still.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const s = sim.current
    const detach = attachGlass(el, bend.current, relief.current)
    return () => {
      detach()
      cancelAnimationFrame(s.frame)
      s.frame = 0
      window.clearTimeout(navTimer.current)
    }
  }, [])

  const draw = (now: number) => {
    const s = sim.current
    const el = root.current
    const cv = canvas.current
    const ctx = cv?.getContext('2d')
    if (!el || !cv || !ctx) return
    const dt = Math.min(0.04, (now - s.last) / 1000 || 0.016)
    s.last = now
    s.time += dt
    s.level += (s.target - s.level) * (1 - Math.exp(-dt * s.speed))
    s.slopeV += ((s.lean - s.slope) * 90 - s.slopeV * 7) * dt
    s.slope += s.slopeV * dt

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = el.clientWidth
    const h = el.clientHeight
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr)
      cv.height = Math.round(h * dpr)
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)
    if (s.level > 0.004) {
      const base = h * (1 - s.level)
      const calm = Math.min(1, s.level * 5)
      const amp = 1.6 * calm + Math.min(3, Math.abs(s.slopeV) * 0.12)
      const surface = (x: number) =>
        base + s.slope * (x / w - 0.5) + Math.sin(x * 0.055 + s.time * 3.4) * amp + Math.sin(x * 0.021 - s.time * 2.1) * amp * 0.8
      const trace = () => {
        ctx.beginPath()
        ctx.moveTo(-2, surface(-2))
        for (let x = 4; x <= w + 4; x += 6) ctx.lineTo(x, surface(x))
      }
      trace()
      ctx.lineTo(w + 4, h + 2)
      ctx.lineTo(-2, h + 2)
      ctx.closePath()
      const fill = ctx.createLinearGradient(0, base - 4, 0, h)
      fill.addColorStop(0, 'rgba(240, 206, 128, 0.94)')
      fill.addColorStop(1, 'rgba(196, 148, 62, 0.96)')
      ctx.fillStyle = fill
      ctx.fill()
      trace()
      ctx.strokeStyle = 'rgba(255, 246, 220, 0.9)'
      ctx.lineWidth = 1.4
      ctx.stroke()
    }
    el.style.setProperty('--level', String(Math.min(1, Math.max(0, s.level))))

    const resting = s.target === 0 && s.level < 0.004
    if (resting) {
      s.level = 0
      ctx.clearRect(0, 0, w, h)
      el.style.setProperty('--level', '0')
      s.frame = 0
      return
    }
    s.frame = requestAnimationFrame(draw)
  }

  const run = (target: number, speed: number) => {
    const s = sim.current
    s.target = target
    s.speed = still.current ? 60 : speed
    if (!s.frame) {
      s.last = performance.now()
      s.frame = requestAnimationFrame(draw)
    }
  }

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const el = root.current
    if (!el || e.pointerType !== 'mouse' || still.current) return
    const r = el.getBoundingClientRect()
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) - 0.5
    const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) - 0.5
    // The side under the cursor sinks, and the liquid runs toward it.
    el.style.setProperty('--ry', `${x * 20}deg`)
    el.style.setProperty('--rx', `${-y * 22}deg`)
    el.style.setProperty('--mx', `${(x + 0.5) * 100}%`)
    el.style.setProperty('--sheen', '1')
    sim.current.lean = -x * r.height * 0.55
  }
  const onLeave = () => {
    const el = root.current
    if (!el) return
    for (const v of ['--rx', '--ry', '--sheen']) el.style.removeProperty(v)
    sim.current.lean = 0
    if (!navTimer.current) run(0, 3.2)
  }

  const onLinkClick = (e: MouseEvent<HTMLAnchorElement>) => {
    run(FULL, 9)
    if (!href || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    if (navTimer.current) return
    navTimer.current = window.setTimeout(() => {
      navTimer.current = 0
      router.push(href)
      run(0, 3.2)
    }, still.current ? 0 : NAV_DELAY)
  }

  const shared = {
    className: cn('glass', className),
    'aria-label': label,
    onPointerEnter: (e: PointerEvent<HTMLElement>) => {
      if (e.pointerType === 'mouse' && !disabled) run(HOVER_LEVEL, 1.5)
    },
    onPointerMove,
    onPointerLeave: onLeave,
    onPointerDown: () => !disabled && run(FULL, 9),
    onPointerCancel: onLeave,
    onFocus: () => root.current?.matches(':focus-visible') && run(HOVER_LEVEL, 1.5),
    onBlur: onLeave,
  }
  const inner = (
    <>
      <i ref={bend} className="glass-bend" aria-hidden="true" />
      <canvas ref={relief} className="glass-relief" aria-hidden="true" />
      <canvas ref={canvas} className="glass-liquid" aria-hidden="true" />
      <span className="glass-label glass-label-dry">{children}</span>
      <span className="glass-label glass-label-wet" aria-hidden="true">{children}</span>
    </>
  )

  if (href) {
    return (
      <Link ref={root as never} href={href} {...shared} onClick={onLinkClick}>
        {inner}
      </Link>
    )
  }
  return (
    <button
      ref={root as never}
      type={type}
      disabled={disabled}
      {...shared}
      onClick={() => {
        run(FULL, 9)
        window.setTimeout(() => run(root.current?.matches(':hover') ? HOVER_LEVEL : 0, 2.4), 700)
        onClick?.()
      }}
    >
      {inner}
    </button>
  )
}
