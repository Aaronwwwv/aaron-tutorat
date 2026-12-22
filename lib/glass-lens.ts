// Liquid glass, ported from Aaron's glass-menu skill (glass.js). Clear glass: it
// bends and slightly splits what passes behind the rim, with no blur and no border.
const NS = 'http://www.w3.org/2000/svg'
const MARGIN = 34 // px the lens layer reaches past the element: more than the largest shift
const BEND = 40 // px, full scale of the displacement (half of it is the largest shift)
const SPLIT = 0.13 // how far red and blue stray from green: the chromatic fringe
let host: SVGSVGElement | null = null
let count = 0

// Only Chromium applies an SVG filter to a backdrop. Elsewhere the glass stays clear, with its relief.
function canRefract() {
  const nav = navigator as Navigator & { userAgentData?: { brands?: { brand: string }[] } }
  return !!nav.userAgentData?.brands?.some((b) => /Chromium/.test(b.brand))
}

function lensHost() {
  if (!host) {
    host = document.createElementNS(NS, 'svg')
    host.setAttribute('aria-hidden', 'true')
    host.style.cssText = 'position:absolute;width:0;height:0'
    document.body.prepend(host)
  }
  return host
}

function bend(node: HTMLElement, filter: SVGFilterElement, w: number, h: number, r: number) {
  const W = w + 2 * MARGIN
  const H = h + 2 * MARGIN
  const map = document.createElement('canvas')
  map.width = W
  map.height = H
  const g = map.getContext('2d')
  if (!g) return
  const image = g.createImageData(W, H)
  const d = image.data
  const bevel = Math.min(h * 0.44, r)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const px = x + 0.5 - MARGIN
      const py = y + 0.5 - MARGIN
      const vx = px - Math.min(Math.max(px, r), w - r)
      const vy = py - Math.min(Math.max(py, r), h - r)
      const l = Math.hypot(vx, vy) || 1
      const t = Math.min(1, Math.max(0, 1 - (r - l) / bevel))
      const k = t * t * (0.55 + 0.45 * t) // starts gently inside, steepest at the rim
      const i = (y * W + x) * 4
      d[i] = 127.5 + (vx / l) * k * 127.5
      d[i + 1] = 127.5 + (vy / l) * k * 127.5
      d[i + 2] = 128
      d[i + 3] = 255
    }
  }
  g.putImageData(image, 0, 0)

  const channel = (n: number, scale: number) => {
    const rows = [0, 1, 2].map((row) => [0, 1, 2, 3, 4].map((c) => (row === n && c === n ? 1 : 0)).join(' '))
    return `<feDisplacementMap in="SourceGraphic" in2="m" scale="${scale}" xChannelSelector="R" yChannelSelector="G" result="d${n}"/><feColorMatrix in="d${n}" values="${rows.join(' ')} 0 0 0 1 0" result="c${n}"/>`
  }
  // A new id forces Chromium to pick up the new map.
  filter.id = `bend-${++count}`
  filter.setAttribute('width', String(W))
  filter.setAttribute('height', String(H))
  filter.innerHTML = `<feImage href="${map.toDataURL()}" x="0" y="0" width="${W}" height="${H}" result="m" preserveAspectRatio="none"/>${channel(0, BEND * (1 - SPLIT))}${channel(1, BEND)}${channel(2, BEND * (1 + SPLIT))}<feComposite in="c0" in2="c1" operator="arithmetic" k2="1" k3="1" result="rg"/><feComposite in="rg" in2="c2" operator="arithmetic" k2="1" k3="1"/>`
  node.style.inset = `${-MARGIN}px`
  node.style.clipPath = `inset(${MARGIN}px round ${r}px)`
  node.style.backdropFilter = `url(#${filter.id})`
}

// A soft sheen on the rim lit from the top left and a faint gloss at the top. No drawn outline.
function relief(canvas: HTMLCanvasElement, w: number, h: number, r: number) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const W = (canvas.width = Math.round(w * dpr))
  const H = (canvas.height = Math.round(h * dpr))
  const g = canvas.getContext('2d')
  if (!g) return
  const image = g.createImageData(W, H)
  const d = image.data
  const R = Math.max(r * dpr, 1)
  const bevel = Math.max(1, Math.min(20, h * 0.36, r) * dpr)
  const top = Math.min(H * 0.42, 30 * dpr)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const px = x + 0.5
      const py = y + 0.5
      const dx = px - Math.min(Math.max(px, R), W - R)
      const dy = py - Math.min(Math.max(py, R), H - R)
      const l = Math.hypot(dx, dy) || 1
      const dist = l - R
      if (dist > 0) continue
      const edge = 1 - Math.min(1, -dist / bevel)
      const facing = Math.max(0, (dx / l) * -0.55 + (dy / l) * -0.83)
      const lit = facing ** 1.4 * edge * edge * 0.28
      const gloss = py < top ? 0.09 * (1 - py / top) ** 2 * Math.min(1, -dist / (6 * dpr)) : 0
      const i = (y * W + x) * 4
      d[i] = d[i + 1] = d[i + 2] = 255
      d[i + 3] = 255 * Math.min(1, lit + gloss) * Math.min(1, -dist / dpr)
    }
  }
  g.putImageData(image, 0, 0)
}

// Dresses el and rebuilds it when its size changes. Returns a cleanup.
export function attachGlass(el: HTMLElement, bendNode: HTMLElement, reliefCanvas: HTMLCanvasElement) {
  const filter = canRefract() ? document.createElementNS(NS, 'filter') : null
  if (filter) {
    for (const [k, v] of [['x', '0'], ['y', '0'], ['filterUnits', 'userSpaceOnUse'], ['primitiveUnits', 'userSpaceOnUse'], ['color-interpolation-filters', 'sRGB']]) {
      filter.setAttribute(k, v)
    }
    lensHost().appendChild(filter)
  }
  let size = ''
  const build = () => {
    const w = el.offsetWidth
    const h = el.offsetHeight
    if (w < 8 || h < 8 || size === `${w}x${h}`) return
    size = `${w}x${h}`
    const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2)
    relief(reliefCanvas, w, h, r)
    if (filter) bend(bendNode, filter, w, h, r)
  }
  const observer = new ResizeObserver(build)
  observer.observe(el)
  build()
  return () => {
    observer.disconnect()
    filter?.remove()
  }
}
