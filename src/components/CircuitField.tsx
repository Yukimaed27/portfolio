import { useEffect, useRef } from 'react'
export type Impact = { x: number; y: number } // coordenadas normalizadas (-1..1)

/* ───────── Ajustes ───────── */
const COLORS = ['#9a86ff', '#4d8dff', '#7b6dff', '#6fd3f0', '#b9a9ff'] // violeta, azul, índigo, cian suave y lavanda: la paleta de la web (uno por ruta)
const RADIUS_VMIN = 0.16 // radio de la linterna (fracción del lado menor de la pantalla)
const DENSITY = 4 // rutas por cada 100 000 px²
const SPEED = 360 // velocidad de las cargas (px/s)
const GROW = 900 // velocidad a la que una pista se dibuja desde el cursor (px/s)
const FADE = 1.3 // segundos que tarda en apagarse una pista
const WAVE_SPEED = 1700 // velocidad de la onda del clic (px/s)
const WAVE_WIDTH = 55 // grosor de la onda (px)
const IDLE_ALPHA = 0.016 // lo poco que se ve la placa en reposo
const GLOW = 0.5 // intensidad general (1 = máximo; todo se multiplica por GLOW × 2)
const SAMPLE = 6 // separación de las muestras a lo largo de cada pista (px)
const MAX_CHARGES = 60
const TAIL = 64 // largo de la estela de una carga (px)

type Pt = { x: number; y: number }
type Shape = 'circle' | 'square' | 'hex' | 'chip'
type Node = { x: number; y: number; shape: Shape; flash: number; rot: number }
type Route = {
  pts: Pt[]; cum: number[]; len: number; color: string
  xs: Float32Array; ys: Float32Array; E: Float32Array
  nodes: [Node, Node]
  x0: number; y0: number; x1: number; y1: number
  active: boolean; span: number; maxSpan: number; center: number; nextCharge: number; wave: number
}
type Charge = { r: Route; s: number; dir: 1 | -1; life: number }
type Wave = { x: number; y: number; t: number; id: number }

/** Generador pseudoaleatorio con semilla: la placa es la misma para un mismo tamaño de pantalla. */
function rng(seed: number) {
  let s = seed >>> 0
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

const DIRS: [number, number][] = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]] // E, SE, S, SO, O, NO, N, NE (de 45° en 45°)
const SHAPES: Shape[] = ['circle', 'square', 'hex', 'chip']

/** Pistas que solo van en horizontal, vertical y 45°, alineadas a una cuadrícula, con un nodo de forma distinta en cada extremo. */
function buildBoard(w: number, h: number): Route[] {
  const rnd = rng(Math.round(w) * 7919 + Math.round(h))
  const g = Math.max(30, Math.min(52, Math.round(Math.min(w, h) / 15)))
  const cols = Math.floor(w / g), rows = Math.floor(h / g)
  const ox = (w - cols * g) / 2, oy = (h - rows * g) / 2
  const count = Math.max(10, Math.round((w * h * DENSITY) / 100000))
  const out: Route[] = []
  for (let n = 0, tries = 0; n < count && tries < count * 6; tries++) {
    let gx = 1 + Math.floor(rnd() * (cols - 1)), gy = 1 + Math.floor(rnd() * (rows - 1))
    let d = Math.floor(rnd() * 8)
    if (rnd() < 0.6) d &= ~1 // más pistas rectas que diagonales
    const pts: Pt[] = [{ x: ox + gx * g, y: oy + gy * g }]
    const segs = 2 + Math.floor(rnd() * 4)
    for (let k = 0; k < segs; k++) {
      const [dx, dy] = DIRS[d]
      const steps = (dx && dy ? 2 : 3) + Math.floor(rnd() * (dx && dy ? 5 : 7))
      let moved = 0
      for (let i = 0; i < steps; i++) {
        const nx = gx + dx, ny = gy + dy
        if (nx < 0 || ny < 0 || nx > cols || ny > rows) break
        gx = nx; gy = ny; moved++
      }
      if (!moved) break
      pts.push({ x: ox + gx * g, y: oy + gy * g })
      d = (d + (rnd() < 0.5 ? 1 : 7) + 8) % 8 // giro de 45° a un lado u otro
    }
    if (pts.length < 3) continue
    const cum = [0]
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y))
    const len = cum[cum.length - 1]
    if (len < g * 5) continue
    const N = Math.ceil(len / SAMPLE) + 1
    const xs = new Float32Array(N), ys = new Float32Array(N)
    let seg = 1
    for (let i = 0; i < N; i++) {
      const s = Math.min(len, i * SAMPLE)
      while (seg < cum.length - 1 && cum[seg] < s) seg++
      const t = (s - cum[seg - 1]) / (cum[seg] - cum[seg - 1] || 1)
      xs[i] = pts[seg - 1].x + (pts[seg].x - pts[seg - 1].x) * t
      ys[i] = pts[seg - 1].y + (pts[seg].y - pts[seg - 1].y) * t
    }
    const node = (p: Pt): Node => ({ x: p.x, y: p.y, shape: SHAPES[Math.floor(rnd() * 4)], flash: 0, rot: rnd() < 0.5 ? 0 : Math.PI / 2 })
    out.push({
      pts, cum, len, color: COLORS[n % COLORS.length], xs, ys, E: new Float32Array(N),
      nodes: [node(pts[0]), node(pts[pts.length - 1])],
      x0: Math.min(...pts.map((q) => q.x)), y0: Math.min(...pts.map((q) => q.y)), x1: Math.max(...pts.map((q) => q.x)), y1: Math.max(...pts.map((q) => q.y)), active: false, span: 0, maxSpan: 0, center: 0, nextCharge: 0, wave: -1,
    })
    n++
  }
  return out
}

function rgba(hex: string, a: number) {
  const v = parseInt(hex.slice(1), 16)
  return `rgba(${v >> 16},${(v >> 8) & 255},${v & 255},${Math.max(0, Math.min(1, a)).toFixed(3)})`
}

function drawNode(ctx: CanvasRenderingContext2D, n: Node, size: number, color: string, a: number) {
  if (a < 0.02) return
  ctx.save()
  ctx.translate(n.x, n.y)
  ctx.lineWidth = 1.3
  ctx.strokeStyle = rgba(color, a)
  ctx.fillStyle = rgba(color, a * 0.22)
  ctx.beginPath()
  if (n.shape === 'circle') ctx.arc(0, 0, size, 0, Math.PI * 2)
  else if (n.shape === 'square') ctx.rect(-size, -size, size * 2, size * 2)
  else if (n.shape === 'hex') for (let i = 0; i < 6; i++) { const t = (Math.PI / 3) * i; i ? ctx.lineTo(Math.cos(t) * size * 1.15, Math.sin(t) * size * 1.15) : ctx.moveTo(Math.cos(t) * size * 1.15, Math.sin(t) * size * 1.15) }
  else {
    ctx.rotate(n.rot)
    const cw = size * 1.5, ch = size
    ctx.rect(-cw, -ch, cw * 2, ch * 2)
    for (let i = -1; i <= 1; i++) { ctx.moveTo(i * cw * 0.55, -ch); ctx.lineTo(i * cw * 0.55, -ch - size * 0.55); ctx.moveTo(i * cw * 0.55, ch); ctx.lineTo(i * cw * 0.55, ch + size * 0.55) }
  }
  if (n.shape === 'hex') ctx.closePath()
  ctx.fill()
  ctx.stroke()
  ctx.restore()
}

export default function CircuitField({ impact }: { impact: Impact | null }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const idleRef = useRef<HTMLCanvasElement>(null)
  const waveRequest = useRef<((x: number, y: number) => void) | null>(null)
  const breakAt = useRef(0)

  // El clic (o la ruptura automática) lanza una onda desde ese punto.
  useEffect(() => {
    if (impact) { breakAt.current = performance.now(); waveRequest.current?.((impact.x * 0.5 + 0.5) * innerWidth, (0.5 - impact.y * 0.5) * innerHeight) }
  }, [impact])

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const idle = idleRef.current, ictx = idle?.getContext('2d')
    if (!ctx || !idle || !ictx) return
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0, h = 0, dpr = 1, radius = 150, nodeSize = 8
    let routes: Route[] = []
    const charges: Charge[] = []
    const waves: Wave[] = []
    const ptr = { x: -1e4, y: -1e4, on: false }
    let raf = 0, last = performance.now(), waveId = 0, dirty = true

    const resize = () => {
      w = innerWidth; h = innerHeight
      dpr = Math.min(1.5, devicePixelRatio || 1)
      const ddpr = Math.min(1.15, dpr) // la capa de efectos se repinta cada fotograma: resolución contenida
      idle.width = Math.round(w * dpr); idle.height = Math.round(h * dpr)
      canvas.width = Math.round(w * ddpr); canvas.height = Math.round(h * ddpr)
      ctx.setTransform(ddpr, 0, 0, ddpr, 0, 0); ictx.setTransform(dpr, 0, 0, dpr, 0, 0)
      radius = Math.min(w, h) * RADIUS_VMIN + 40
      nodeSize = Math.max(6, Math.min(10, Math.min(w, h) / 70))
      routes = buildBoard(w, h)
      charges.length = 0
      paintIdle(still ? 0.07 : IDLE_ALPHA)
      dirty = true
    }

    /** La placa en reposo se pinta una sola vez en su propia capa (casi invisible). */
    const paintIdle = (alpha: number) => {
      ictx.clearRect(0, 0, w, h)
      ictx.globalCompositeOperation = 'lighter'
      ictx.lineWidth = 1
      for (const r of routes) {
        ictx.strokeStyle = rgba(r.color, alpha)
        ictx.beginPath(); r.pts.forEach((q, i) => (i ? ictx.lineTo(q.x, q.y) : ictx.moveTo(q.x, q.y))); ictx.stroke()
      }
    }

    /** Sprites de brillo (uno por color) para la cabeza de las cargas. */
    const sprites = new Map<string, HTMLCanvasElement>()
    const sprite = (color: string) => {
      let c = sprites.get(color)
      if (!c) {
        c = document.createElement('canvas'); c.width = c.height = 40
        const g = c.getContext('2d')!, gr = g.createRadialGradient(20, 20, 0, 20, 20, 20)
        gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, rgba(color, 0.6)); gr.addColorStop(1, rgba(color, 0))
        g.fillStyle = gr; g.fillRect(0, 0, 40, 40); sprites.set(color, c)
      }
      return c
    }

    waveRequest.current = (x, y) => { if (!still) waves.push({ x, y, t: 0, id: ++waveId }) }

    const spawn = (r: Route, s: number, dir: 1 | -1) => { if (charges.length < MAX_CHARGES) charges.push({ r, s, dir, life: 1 }) }

    /** Posición (px) de un punto a distancia `s` de la pista. */
    const at = (r: Route, s: number): Pt => {
      const f = Math.max(0, Math.min(r.xs.length - 1, s / SAMPLE)), i = Math.floor(f), j = Math.min(r.xs.length - 1, i + 1), t = f - i
      return { x: r.xs[i] + (r.xs[j] - r.xs[i]) * t, y: r.ys[i] + (r.ys[j] - r.ys[i]) * t }
    }
    const energyAt = (r: Route, s: number) => r.E[Math.max(0, Math.min(r.E.length - 1, Math.round(s / SAMPLE)))]

    const frame = (now: number) => {
      if (breakAt.current && now - breakAt.current > 1800) { ctx.clearRect(0, 0, w, h); return } // el banner ya se desvaneció: se detiene el bucle
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (!dirty && !ptr.on && !charges.length && !waves.length) return // nada que dibujar: no se gasta CPU
      dirty = false
      ctx.globalCompositeOperation = 'source-over'
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'

      // 1) La linterna: las pistas cercanas al cursor se dibujan desde él, y se apagan poco a poco al alejarse.
      for (const r of routes) {
        let best = Infinity, bi = 0
        if (ptr.on && ptr.x > r.x0 - radius && ptr.x < r.x1 + radius && ptr.y > r.y0 - radius && ptr.y < r.y1 + radius) {
          for (let i = 0; i < r.xs.length; i += 2) {
            const dx = r.xs[i] - ptr.x, dy = r.ys[i] - ptr.y, d2 = dx * dx + dy * dy
            if (d2 < best) { best = d2; bi = i }
          }
        }
        const d = Math.sqrt(best)
        if (ptr.on && d < radius) {
          if (!r.active) { r.active = true; r.span = 0 }
          r.center = bi * SAMPLE
          r.maxSpan = radius * 1.7 * (1 - d / radius) + 50
          r.span = Math.min(r.maxSpan, r.span + GROW * dt)
          const lo = Math.max(0, Math.floor((r.center - r.span) / SAMPLE)), hi = Math.min(r.E.length - 1, Math.ceil((r.center + r.span) / SAMPLE))
          for (let i = lo; i <= hi; i++) {
            const v = 1 - Math.abs(i * SAMPLE - r.center) / (r.maxSpan + 1)
            if (v > r.E[i]) r.E[i] = v
          }
          if (now / 1000 > r.nextCharge && r.span > 30) {
            r.nextCharge = now / 1000 + 0.3 + Math.random() * 0.25
            spawn(r, r.center, Math.random() < 0.5 ? 1 : -1)
          }
        } else r.active = false
      }

      // 2) La onda del clic enciende todo lo que toca y lanza una carga por cada pista alcanzada.
      for (let k = waves.length - 1; k >= 0; k--) {
        const wv = waves[k]
        wv.t += dt
        const rad = wv.t * WAVE_SPEED
        if (rad > Math.hypot(w, h) + WAVE_WIDTH * 2) { waves.splice(k, 1); continue }
        const lo2 = Math.max(0, rad - WAVE_WIDTH) ** 2, hi2 = (rad + WAVE_WIDTH) ** 2
        for (const r of routes) {
          // la onda solo toca esta pista si el anillo cruza su caja
          const nx = Math.max(r.x0, Math.min(wv.x, r.x1)), ny = Math.max(r.y0, Math.min(wv.y, r.y1))
          const fx = Math.max(Math.abs(wv.x - r.x0), Math.abs(wv.x - r.x1)), fy = Math.max(Math.abs(wv.y - r.y0), Math.abs(wv.y - r.y1))
          if ((nx - wv.x) ** 2 + (ny - wv.y) ** 2 > hi2 || fx * fx + fy * fy < lo2) continue
          let hit = false
          for (let i = 0; i < r.xs.length; i++) {
            const dx = r.xs[i] - wv.x, dy = r.ys[i] - wv.y, d2 = dx * dx + dy * dy
            if (d2 > lo2 && d2 < hi2) { const v = 0.75 * (1 - Math.abs(Math.sqrt(d2) - rad) / WAVE_WIDTH); if (v > r.E[i]) r.E[i] = v; hit = true }
          }
          if (hit && r.wave !== wv.id) { r.wave = wv.id; spawn(r, Math.random() * r.len, Math.random() < 0.5 ? 1 : -1) }
          for (const n of r.nodes) { const d2 = (n.x - wv.x) ** 2 + (n.y - wv.y) ** 2; if (d2 > lo2 && d2 < hi2) n.flash = 0.9 }
        }
        ctx.strokeStyle = `rgba(185,169,255,${(0.1 * Math.max(0, 1 - rad / Math.hypot(w, h))).toFixed(3)})`
        ctx.lineWidth = 1.2
        ctx.beginPath(); ctx.arc(wv.x, wv.y, rad, 0, Math.PI * 2); ctx.stroke()
      }

      // 3) Pistas encendidas (con brillo aditivo): se agrupan por intensidad para hacer pocos trazos.
      let alive = false
      for (const r of routes) {
        const E = r.E
        let any = false
        for (let i = 0; i < E.length; i++) if (E[i] > 0) { E[i] = Math.max(0, E[i] - dt / FADE); any = true }
        for (const n of r.nodes) n.flash = Math.max(0, n.flash - dt / 0.9)
        if (!any) { for (const n of r.nodes) { if (n.flash > 0) { drawNode(ctx, n, nodeSize, r.color, n.flash * GLOW * 2); alive = true } } continue }
        alive = true
        const bk: number[][] = [[], [], [], []]
        for (let i = 0; i < E.length - 1; i++) {
          const e = Math.max(E[i], E[i + 1])
          if (e >= 0.04) bk[Math.min(3, Math.floor(e * 4))].push(i)
        }
        bk.forEach((list, q) => {
          if (!list.length) return
          const a = (q + 0.6) / 4
          ctx.beginPath()
          for (const i of list) { ctx.moveTo(r.xs[i], r.ys[i]); ctx.lineTo(r.xs[i + 1], r.ys[i + 1]) }
          ctx.strokeStyle = rgba(r.color, a * 0.1 * GLOW * 2); ctx.lineWidth = 4; ctx.stroke() // resplandor
          ctx.strokeStyle = rgba(r.color, a * 0.75 * GLOW * 2); ctx.lineWidth = 1.2; ctx.stroke() // núcleo
        })
        const ends = [E[0], E[E.length - 1]]
        r.nodes.forEach((n, k) => drawNode(ctx, n, nodeSize, r.color, Math.max(n.flash, ends[k] * 0.6) * GLOW * 2))
      }
      if (alive) dirty = true

      // 4) Cargas: pulsos de luz con estela que viajan por las pistas encendidas y hacen destellar el nodo al que llegan.
      for (let k = charges.length - 1; k >= 0; k--) {
        const c = charges[k]
        c.s += c.dir * SPEED * dt
        const e = energyAt(c.r, c.s)
        if (e < 0.05) c.life -= dt * 4; else c.life = Math.min(1, c.life + dt * 4)
        if (c.s <= 0 || c.s >= c.r.len) { c.r.nodes[c.s <= 0 ? 0 : 1].flash = 1; charges.splice(k, 1); continue }
        if (c.life <= 0) { charges.splice(k, 1); continue }
        const head = at(c.r, c.s), tail = at(c.r, Math.max(0, Math.min(c.r.len, c.s - c.dir * TAIL)))
        const grad = ctx.createLinearGradient(head.x, head.y, tail.x, tail.y)
        grad.addColorStop(0, rgba('#ffffff', 0.55 * c.life * GLOW * 2)); grad.addColorStop(1, rgba(c.r.color, 0))
        ctx.strokeStyle = grad; ctx.lineWidth = 2.4
        ctx.beginPath(); ctx.moveTo(head.x, head.y)
        const mid = at(c.r, c.s - c.dir * TAIL * 0.5); ctx.lineTo(mid.x, mid.y); ctx.lineTo(tail.x, tail.y); ctx.stroke()
        ctx.globalAlpha = c.life * GLOW * 2
        ctx.drawImage(sprite(c.r.color), head.x - 13, head.y - 13, 26, 26)
        ctx.globalAlpha = 1
      }
    }

    // Ratón y dedo (la linterna sigue al puntero; en pantallas táctiles solo mientras se toca).
    const move = (e: PointerEvent) => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = !breakAt.current }
    const down = (e: PointerEvent) => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = !breakAt.current }
    const up = (e: PointerEvent) => { if (e.pointerType !== 'mouse') ptr.on = false }
    const leave = () => { ptr.on = false }
    addEventListener('pointermove', move, { passive: true })
    addEventListener('pointerdown', down, { passive: true })
    addEventListener('pointerup', up, { passive: true })
    addEventListener('pointercancel', leave, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    addEventListener('resize', resize)
    resize()
    if (!still) raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('pointermove', move); removeEventListener('pointerdown', down); removeEventListener('pointerup', up); removeEventListener('pointercancel', leave)
      document.documentElement.removeEventListener('pointerleave', leave)
      removeEventListener('resize', resize)
      waveRequest.current = null
    }
  }, [])

  return (
    <>
      <canvas ref={idleRef} className="banner__circuit" aria-hidden="true" />
      <canvas ref={ref} className="banner__circuit" aria-hidden="true" />
    </>
  )
}

