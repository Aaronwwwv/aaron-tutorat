'use client'

import { useEffect, useRef, type ReactNode } from 'react'

const TIP = 0.64 // the tip of the thread stays at this share of the screen height
const NS = 'http://www.w3.org/2000/svg'

type Box = { left: number; right: number; bottom: number; top: number }

// Layout position inside root, ignoring the reveal transforms.
function boxIn(el: HTMLElement, root: HTMLElement): Box {
  let left = 0
  let top = 0
  let node: HTMLElement | null = el
  while (node && node !== root) {
    left += node.offsetLeft
    top += node.offsetTop
    node = node.offsetParent as HTMLElement | null
  }
  return { left, top, right: left + el.offsetWidth, bottom: top + el.offsetHeight }
}

// A gold thread that runs under each [data-thread] title, then comes back to the
// centre and drops as an arrow onto [data-thread-end]. Scrolling draws it.
export function GoldThread({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement | null>(null)
  const svg = useRef<SVGSVGElement | null>(null)

  useEffect(() => {
    const r = root.current
    const s = svg.current
    if (!r || !s) return
    const strokes = [...s.querySelectorAll<SVGPathElement>('[data-line]')]
    const head = s.querySelector<SVGPathElement>('[data-head]')
    const spark = s.querySelector<SVGGElement>('[data-spark]')
    if (!head || !spark) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let keys: [y: number, length: number][] = []
    let total = 0
    let shown = 0
    let frame = 0
    let last = 0

    const paint = (length: number) => {
      for (const p of strokes) p.style.strokeDashoffset = String(total - length)
      const near = Math.min(1, Math.max(0, (length - total + 40) / 40))
      head.style.opacity = String(near)
      const at = strokes[0].getPointAtLength(length)
      spark.setAttribute('transform', `translate(${at.x} ${at.y})`)
      spark.style.opacity = length < 2 ? '0' : String(1 - near)
    }

    const target = () => {
      if (still) return total
      const y = window.innerHeight * TIP - r.getBoundingClientRect().top
      if (y <= keys[0][0]) return 0
      for (let i = 1; i < keys.length; i++) {
        const [y1, l1] = keys[i]
        if (y > y1) continue
        const [y0, l0] = keys[i - 1]
        return l0 + ((y - y0) / Math.max(1, y1 - y0)) * (l1 - l0)
      }
      return total
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const goal = target()
      shown += (goal - shown) * (1 - Math.exp(-dt * 7))
      if (Math.abs(goal - shown) < 0.4) shown = goal
      paint(shown)
      frame = shown === goal ? 0 : requestAnimationFrame(tick)
    }
    const wake = () => {
      if (frame || !keys.length) return
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }

    const build = () => {
      const w = r.offsetWidth
      const titles = [...r.querySelectorAll<HTMLElement>('[data-thread]')].map((el) => boxIn(el, r))
      const endEl = r.querySelector<HTMLElement>('[data-thread-end]')
      if (!titles.length || !endEl) return
      const end = boxIn(endEl, r)
      const wide = w >= 768
      const dirs = wide ? [1, 1, -1] : [1, -1, 1]
      const pad = wide ? 10 : -14 // control points only: the curve itself stays on screen
      const clampX = (x: number) => Math.min(w - pad, Math.max(pad, x))
      const f = (n: number) => n.toFixed(1)

      let d = ''
      const stops: { y: number; d: string }[] = []
      let x = 0
      let y = 0
      let dir = 1
      titles.forEach((t, i) => {
        const next = dirs[i % dirs.length]
        // on a phone the runs stop short of the edges, to leave room for round turns
        const left = wide || i === 0 ? t.left : t.left + 48
        const right = wide ? t.right : Math.min(t.right, w - 88)
        const inX = next > 0 ? left : right
        const outX = next > 0 ? right : wide ? left : t.left + 48
        const inY = t.bottom + (wide ? 34 : 24)
        const outY = t.bottom + (wide ? 18 : 14)
        if (i === 0) d = `M${f(inX)} ${f(inY)}`
        else {
          const reach = wide ? 230 : 104
          d += ` C${f(clampX(x + dir * reach))} ${f(y)} ${f(clampX(inX - next * reach))} ${f(inY)} ${f(inX)} ${f(inY)}`
        }
        stops.push({ y: t.bottom - 30, d })
        const third = (outX - inX) / 3
        d += ` C${f(inX + third)} ${f(inY)} ${f(outX - third)} ${f(outY)} ${f(outX)} ${f(outY)}`
        stops.push({ y: t.bottom + 60, d })
        x = outX
        y = outY
        dir = next
      })

      // turn back to the centre, then straight down
      const cx = w / 2
      const tipY = end.top - (wide ? 30 : 22)
      const drop = tipY - y
      const midY = y + drop * 0.22
      const joinY = y + drop * 0.52
      const turn = wide ? 150 : 96
      const midX = x + (cx - x) * 0.3
      d += ` C${f(clampX(x + dir * turn))} ${f(y)} ${f(clampX(x + dir * turn * 0.8))} ${f(midY)} ${f(midX)} ${f(midY)}`
      d += ` C${f(midX + (cx - midX) * 0.75)} ${f(midY)} ${f(cx)} ${f(midY + (joinY - midY) * 0.3)} ${f(cx)} ${f(joinY)}`
      stops.push({ y: joinY, d })
      d += ` L${f(cx)} ${f(tipY)}`
      stops.push({ y: tipY, d })

      s.setAttribute('viewBox', `0 0 ${w} ${r.offsetHeight}`)
      const probe = document.createElementNS(NS, 'path')
      keys = stops.map((k) => {
        probe.setAttribute('d', k.d)
        return [k.y, probe.getTotalLength()]
      })
      total = keys[keys.length - 1][1]
      for (const p of strokes) {
        p.setAttribute('d', d)
        p.style.strokeDasharray = `${total} ${total + 10}`
      }
      const a = wide ? 13 : 10
      head.setAttribute('d', `M${f(cx - a)} ${f(tipY - a)} Q${f(cx - 3)} ${f(tipY - 5)} ${f(cx)} ${f(tipY)} Q${f(cx + 3)} ${f(tipY - 5)} ${f(cx + a)} ${f(tipY - a)}`)
      shown = Math.min(shown, total)
      paint(shown)
      wake()
    }

    const observer = new ResizeObserver(build)
    observer.observe(r)
    document.fonts.ready.then(build)
    window.addEventListener('scroll', wake, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', wake)
    }
  }, [])

  return (
    <div ref={root} className="relative">
      <svg ref={svg} className="gold-thread" aria-hidden="true">
        <path data-line strokeWidth="11" opacity="0.07" />
        <path data-line strokeWidth="5" opacity="0.16" />
        <path data-line strokeWidth="2" />
        <path data-head strokeWidth="2" style={{ opacity: 0 }} />
        <g data-spark style={{ opacity: 0 }}>
          <circle r="11" className="gold-thread-halo" />
          <circle r="3" className="gold-thread-core" />
        </g>
      </svg>
      <div className="relative">{children}</div>
    </div>
  )
}
