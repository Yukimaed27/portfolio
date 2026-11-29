export type Pt = [number, number]
export type PCB = { canvas: HTMLCanvasElement; traces: Pt[][] }

const r = (a: number, b: number) => a + Math.random() * (b - a)
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)]

/** Desplaza una polilínea `d` píxeles hacia un lado (con unión en ángulo para que los haces de pistas queden paralelos). */
function offsetPoly(pts: Pt[], d: number): Pt[] {
  const norm = (a: Pt, b: Pt): Pt => {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1
    return [-dy / l, dx / l]
  }
  return pts.map((p, i) => {
    const prev = pts[i - 1], next = pts[i + 1]
    let nx: number, ny: number, k = 1
    if (!prev) [nx, ny] = norm(p, next)
    else if (!next) [nx, ny] = norm(prev, p)
    else {
      const a = norm(prev, p), b = norm(p, next)
      let mx = a[0] + b[0], my = a[1] + b[1]
      const ml = Math.hypot(mx, my) || 1
      mx /= ml; my /= ml
      k = 1 / Math.max(0.5, mx * a[0] + my * a[1])
      nx = mx; ny = my
    }
    return [p[0] + nx * d * k, p[1] + ny * d * k] as Pt
  })
}

const DIRS: Pt[] = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]].map(([x, y]) => {
  const l = Math.hypot(x, y)
  return [x / l, y / l] as Pt
})

/** Ruta que se aleja del punto de partida en `dir`, con giros de 45° (estilo pistas de PCB). */
function route(start: Pt, di: number, u: number, bounds: Pt): Pt[] {
  const pts: Pt[] = [start]
  let cur = start
  let d = di
  const segs = 2 + Math.floor(Math.random() * 3)
  for (let s = 0; s < segs; s++) {
    const len = r(0.1, 0.26) * u
    cur = [cur[0] + DIRS[d][0] * len, cur[1] + DIRS[d][1] * len]
    pts.push(cur)
    // gira ±45° pero sin volver hacia el origen
    const turn = Math.random() < 0.5 ? 1 : 7
    const nd = (d + turn) % 8
    const out = DIRS[di]
    if (DIRS[nd][0] * out[0] + DIRS[nd][1] * out[1] >= -0.01) d = nd
    // vuelve hacia la dirección original para encaminar a la orilla
    if (s === segs - 1 || Math.random() < 0.4) d = di
  }
  const far = Math.max(bounds[0], bounds[1]) * 1.2
  pts.push([cur[0] + DIRS[di][0] * far, cur[1] + DIRS[di][1] * far])
  return pts
}

/** Genera una placa de circuito detallada (chip pequeño al centro, haces de pistas paralelas con giros a 45°, componentes y serigrafía). */
export function generatePCB(cw: number, ch: number, chipPx?: number, draw = true): PCB {
  const cv = document.createElement('canvas')
  // Sin dibujo (solo geometría de pistas invisibles) se usa un lienzo mínimo: el coste es despreciable.
  cv.width = draw ? cw : 8; cv.height = draw ? ch : 8
  const g = cv.getContext('2d')!
  const u = Math.min(cw, ch)
  const cx = cw / 2, cy = ch / 2
  const sp = u * 0.0047
  const chip = chipPx ?? u * 0.1
  const lw = Math.max(0.7, u * 0.0008)

  // Fondo: pizarra azul-violeta oscura con viñeta y rejilla de puntos
  const bg = g.createRadialGradient(cx, cy, u * 0.05, cx, cy, Math.hypot(cw, ch) * 0.55)
  bg.addColorStop(0, '#12132a'); bg.addColorStop(1, '#07070f')
  g.fillStyle = bg; g.fillRect(0, 0, cw, ch)
  g.fillStyle = 'rgba(150,145,230,0.10)'
  const step = u * 0.02
  for (let x = step / 2; x < cw; x += step) for (let y = step / 2; y < ch; y += step) g.fillRect(x, y, 1.2, 1.2)

  const traces: Pt[][] = []
  const notCenter = (x: number, y: number, rad: number) => Math.hypot(x - cx, y - cy) > rad

  // Planos de cobre biselados (dan relieve, como en el ejemplo): polígonos con esquinas a 45°
  for (let i = 0; i < 22; i++) {
    const w = r(0.08, 0.3) * u, h = r(0.05, 0.2) * u
    const x = r(0, cw - w), y = r(0, ch - h), c = Math.min(w, h) * r(0.15, 0.4)
    if (!notCenter(x + w / 2, y + h / 2, chip * 1.6)) continue
    g.beginPath()
    g.moveTo(x + c, y); g.lineTo(x + w - c, y); g.lineTo(x + w, y + c); g.lineTo(x + w, y + h - c)
    g.lineTo(x + w - c, y + h); g.lineTo(x + c, y + h); g.lineTo(x, y + h - c); g.lineTo(x, y + c); g.closePath()
    const gr = g.createLinearGradient(x, y, x + w, y + h)
    gr.addColorStop(0, 'rgba(70,68,150,0.20)'); gr.addColorStop(1, 'rgba(25,25,60,0.18)')
    g.fillStyle = gr; g.fill()
    g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 2; g.stroke()
    g.strokeStyle = 'rgba(175,170,255,0.16)'; g.lineWidth = 1; g.stroke()
  }
  const hotColor = 'rgba(105,160,255,0.38)'
  const baseColor = 'rgba(140,135,225,0.26)'
  const hiColor = 'rgba(210,205,255,0.08)'
  const line = (pts: Pt[], color: string, w: number) => {
    g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])))
    g.strokeStyle = color; g.lineWidth = w; g.stroke()
  }
  g.lineCap = 'round'; g.lineJoin = 'round'

  const bundle = (base: Pt[], n: number, hotProb: number) => {
    for (let k = 0; k < n; k++) {
      const off = (k - (n - 1) / 2) * sp
      const pts = offsetPoly(base, off)
      const hot = Math.random() < hotProb
      line(offsetPoly(pts, lw * 1.6), 'rgba(0,0,0,0.55)', lw * 1.4)
      line(pts, hot ? hotColor : baseColor, lw)
      line(offsetPoly(pts, lw * 1.2), hiColor, lw * 0.5)
      if (k % 2 === 0) traces.push(pts)
    }
  }

  // Haces principales desde el chip (8 direcciones)
  const mains: { base: Pt[]; di: number }[] = []
  for (let di = 0; di < 8; di++) {
    const diag = di % 2 === 1
    const half = chip / 2
    const start: Pt = [cx + DIRS[di][0] * (half + (diag ? half * 0.4 : 4)), cy + DIRS[di][1] * (half + (diag ? half * 0.4 : 4))]
    const base = route(start, di, u, [cw, ch])
    mains.push({ base, di })
    bundle(base, diag ? Math.floor(r(6, 11)) : Math.floor(r(9, 16)), 0.18)
  }
  // Ramas que se desprenden de los haces
  for (let i = 0; i < 64; i++) {
    const m = pick(mains)
    const vi = 1 + Math.floor(Math.random() * (m.base.length - 2))
    const start = m.base[vi]
    const di = (m.di + (Math.random() < 0.5 ? 1 : 7)) % 8
    bundle(route(start, di, u, [cw, ch]), Math.floor(r(3, 9)), 0.15)
  }
  // Pistas sueltas de relleno
  for (let i = 0; i < 130; i++) {
    const start: Pt = [r(0, cw), r(0, ch)]
    if (Math.hypot(start[0] - cx, start[1] - cy) < u * 0.16) continue
    const di = Math.floor(Math.random() * 4) * 2
    const base = route(start, di, u, [cw * 0.4, ch * 0.4]).slice(0, 4)
    bundle(base, Math.floor(r(2, 6)), 0.12)
  }

  // Componentes y vías
  const refs = ['R', 'C', 'U', 'L', 'Q', 'D', 'J']
  const label = (x: number, y: number) => {
    g.fillStyle = 'rgba(190,185,255,0.20)'
    g.font = `500 ${Math.round(u * 0.0095)}px ui-monospace, monospace`
    g.fillText(`${pick(refs)}${Math.floor(r(1, 40))}`, x, y)
  }
  const comp = () => {
    const x = r(0.02, 0.98) * cw, y = r(0.02, 0.98) * ch
    if (!notCenter(x, y, chip * 1.1)) return
    const t = Math.random()
    g.strokeStyle = 'rgba(165,160,240,0.36)'; g.lineWidth = lw * 0.9
    g.fillStyle = 'rgba(7,8,20,0.92)'
    if (t < 0.18) { // QFP: cuerpo cuadrado con patas en los 4 lados
      const sz = r(0.03, 0.055) * u
      g.fillRect(x, y, sz, sz); g.strokeRect(x, y, sz, sz)
      g.beginPath()
      for (let k = 4; k < sz - 2; k += 4) { g.moveTo(x + k, y); g.lineTo(x + k, y - 4); g.moveTo(x + k, y + sz); g.lineTo(x + k, y + sz + 4); g.moveTo(x, y + k); g.lineTo(x - 4, y + k); g.moveTo(x + sz, y + k); g.lineTo(x + sz + 4, y + k) }
      g.stroke()
      g.beginPath(); g.arc(x + 5, y + 5, 1.6, 0, 6.3); g.stroke()
      label(x, y - 8)
    } else if (t < 0.38) { // circuito integrado
      const w = r(0.022, 0.05) * u, h = r(0.012, 0.028) * u
      g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h)
      g.beginPath()
      for (let px = x + 3; px < x + w - 2; px += 4) { g.moveTo(px, y); g.lineTo(px, y - 3); g.moveTo(px, y + h); g.lineTo(px, y + h + 3) }
      g.stroke()
      if (Math.random() < 0.5) label(x, y - 6)
    } else if (t < 0.55) { // fila de SMD
      const n = Math.floor(r(3, 7)), w = u * 0.012
      for (let k = 0; k < n; k++) { g.fillRect(x + k * (w + 3), y, w, w * 0.5); g.strokeRect(x + k * (w + 3), y, w, w * 0.5) }
    } else if (t < 0.68) { // conector con agujeros
      const n = Math.floor(r(5, 11)), w = n * 8 + 6
      g.fillRect(x, y, w, 12); g.strokeRect(x, y, w, 12)
      for (let k = 0; k < n; k++) { g.beginPath(); g.arc(x + 7 + k * 8, y + 6, 2, 0, 6.3); g.stroke() }
    } else if (t < 0.82) { // condensador redondo
      const rad = r(0.007, 0.014) * u
      g.beginPath(); g.arc(x, y, rad, 0, 6.3); g.fill(); g.stroke()
      g.beginPath(); g.arc(x, y, rad * 0.55, 0, 6.3); g.stroke()
      if (Math.random() < 0.4) label(x + rad + 3, y)
    } else if (t < 0.93) { // resistencia
      const w = r(0.01, 0.018) * u, h = w * 0.45
      g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h)
    } else { // puntos de prueba en cuadrícula
      for (let a = 0; a < 3; a++) for (let b2 = 0; b2 < 3; b2++) { g.beginPath(); g.arc(x + a * 9, y + b2 * 9, 2.2, 0, 6.3); g.stroke() }
    }
  }
  for (let i = 0; i < 300; i++) comp()
  // Vías de cosido a lo largo de algunas pistas
  g.strokeStyle = 'rgba(170,165,245,0.30)'; g.lineWidth = lw * 0.8
  traces.filter(() => Math.random() < 0.18).forEach((t) => {
    const cum = cumulative(t)
    for (let d = 20; d < cum[cum.length - 1]; d += 22) {
      const { p, n } = sample(t, cum, d)
      g.beginPath(); g.arc(p[0] + n[0] * 5, p[1] + n[1] * 5, 1.7, 0, 6.3); g.stroke()
    }
  })
  // Serigrafía
  g.fillStyle = 'rgba(190,185,255,0.26)'
  g.font = `600 ${Math.round(u * 0.016)}px ui-monospace, monospace`
  for (const [txt, fx, fy] of [['12V', 0.07, 0.43], ['PT-254', 0.12, 0.2], ['Y-CORE', 0.62, 0.34], ['VCC·GND', 0.78, 0.8], ['FUTURE READY', 0.1, 0.72], ['SDA  SCL', 0.55, 0.9]] as [string, number, number][]) g.fillText(txt, fx * cw, fy * ch)

  // El "procesador" es el propio logo: solo un encapsulado tenue (contorno y patas) alrededor; el emblema va encima.
  const clear = g.createRadialGradient(cx, cy, chip * 0.3, cx, cy, chip * 1.7)
  clear.addColorStop(0, 'rgba(6,6,16,0.92)'); clear.addColorStop(1, 'rgba(6,6,16,0)')
  g.fillStyle = clear; g.fillRect(cx - chip * 2, cy - chip * 2, chip * 4, chip * 4)
  g.strokeStyle = 'rgba(180,175,250,0.45)'; g.lineWidth = lw * 1.1
  g.strokeRect(cx - chip / 2, cy - chip / 2, chip, chip)
  g.beginPath()
  const pin = Math.max(2.5, chip * 0.016)
  for (let t = -chip / 2 + pin * 3; t < chip / 2 - pin * 2; t += pin * 2.4) {
    g.moveTo(cx + t, cy - chip / 2); g.lineTo(cx + t, cy - chip / 2 - chip * 0.06)
    g.moveTo(cx + t, cy + chip / 2); g.lineTo(cx + t, cy + chip / 2 + chip * 0.06)
    g.moveTo(cx - chip / 2, cy + t); g.lineTo(cx - chip / 2 - chip * 0.06, cy + t)
    g.moveTo(cx + chip / 2, cy + t); g.lineTo(cx + chip / 2 + chip * 0.06, cy + t)
  }
  g.strokeStyle = 'rgba(165,160,240,0.4)'; g.lineWidth = lw * 0.8; g.stroke()

  // Viñeta final: el centro se atenúa un poco hacia el texto y los bordes se hunden en negro
  const vg = g.createRadialGradient(cx, cy, u * 0.3, cx, cy, Math.hypot(cw, ch) * 0.6)
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)')
  g.fillStyle = vg; g.fillRect(0, 0, cw, ch)

  return { canvas: cv, traces: traces.filter((t) => t.length > 2) }
}

/** Longitudes acumuladas de una polilínea. */
export function cumulative(pts: Pt[]): number[] {
  const out = [0]
  for (let i = 1; i < pts.length; i++) out.push(out[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  return out
}

/** Punto y normal sobre la polilínea a distancia `d`. */
export function sample(pts: Pt[], cum: number[], d: number): { p: Pt; n: Pt } {
  const total = cum[cum.length - 1]
  const dd = Math.min(Math.max(d, 0), total)
  let i = 1
  while (i < cum.length - 1 && cum[i] < dd) i++
  const a = pts[i - 1], b = pts[i]
  const seg = cum[i] - cum[i - 1] || 1
  const t = (dd - cum[i - 1]) / seg
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1
  return { p: [a[0] + dx * t, a[1] + dy * t], n: [-dy / l, dx / l] }
}
