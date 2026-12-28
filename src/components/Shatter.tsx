import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { cumulative, generatePCB, sample, type Pt } from '../lib/pcb'

export type Impact = { x: number; y: number } // coordenadas normalizadas (-1..1)

type Shard = { geo: THREE.BufferGeometry; pos: THREE.Vector3; vel: THREE.Vector3; spin: THREE.Vector3 }

/** Muro limpio: rejilla regular de baldosas planas (sin fragmentos irregulares). Cada una lleva su trozo de la placa en las UV. */
function buildShards(W: number, H: number): Shard[] {
  const cols = 14
  const cell = W / cols
  const rows = Math.max(6, Math.round(H / cell))
  const cw = W / cols
  const ch = H / rows
  const gap = Math.min(cw, ch) * 0.012
  const out: Shard[] = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = -W / 2 + (c + 0.5) * cw
      const cy = -H / 2 + (r + 0.5) * ch
      const geo = new THREE.BoxGeometry(cw - gap, ch - gap, 0.05)
      const posAttr = geo.getAttribute('position')
      const uv = new Float32Array(posAttr.count * 2)
      for (let i = 0; i < posAttr.count; i++) {
        uv[i * 2] = (posAttr.getX(i) + cx) / W + 0.5
        uv[i * 2 + 1] = (posAttr.getY(i) + cy) / H + 0.5
      }
      geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
      out.push({
        geo,
        pos: new THREE.Vector3(cx, cy, 0),
        vel: new THREE.Vector3(),
        spin: new THREE.Vector3((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 7, (Math.random() - 0.5) * 3),
      })
    }
  }
  return out
}

/** Muro negro: las pistas existen solo como trayectorias invisibles (lib/pcb.ts); lo único que se ve son pequeños parpadeos que las recorren. */
type Board = { traces: Pt[][]; cw: number; ch: number }

function buildBoard(W: number, H: number): Board {
  const cw = 2048
  const ch = Math.max(256, Math.round((cw * H) / W))
  const { traces } = generatePCB(cw, ch, 170, false)
  return { traces, cw, ch }
}

const BOLTS = 44
const BOLT_PTS = 9

function glowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')!
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  r.addColorStop(0, 'rgba(255,255,255,1)')
  r.addColorStop(0.3, 'rgba(255,255,255,0.4)')
  r.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(c)
}

/** Pequeños parpadeos eléctricos que siguen las líneas (invisibles) de la placa. */
function Bolts({ board, W, H, hidden }: { board: Board; W: number; H: number; hidden: boolean }) {
  const tex = useMemo(glowTexture, [])
  const long = useMemo(() => board.traces.map((pts) => ({ pts, cum: cumulative(pts) })).filter((t) => t.cum[t.cum.length - 1] > board.ch * 0.2), [board])
  const fresh = (b?: { path: number }) => ({
    path: Math.floor(Math.random() * long.length),
    d: -Math.random() * board.cw * 0.6,
    v: board.cw * (0.18 + Math.random() * 0.4),
    len: board.cw * (0.012 + Math.random() * 0.03),
    amp: board.ch * (0.0015 + Math.random() * 0.003),
    jitter: Array.from({ length: BOLT_PTS }, () => Math.random() - 0.5),
    next: 0,
    on: true,
    ...(b ? {} : {}),
  })
  const st = useMemo(() => Array.from({ length: BOLTS }, () => fresh()), [long, board]) // eslint-disable-line react-hooks/exhaustive-deps
  const linePos = useMemo(() => new Float32Array(BOLTS * (BOLT_PTS - 1) * 2 * 3), [])
  const dotPos = useMemo(() => new Float32Array(BOLTS * BOLT_PTS * 3), [])
  const lineGeo = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(linePos, 3)); return g }, [linePos])
  const dotGeo = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(dotPos, 3)); return g }, [dotPos])
  const toWorld = (p: Pt): [number, number] => [(p[0] / board.cw - 0.5) * W, (0.5 - p[1] / board.ch) * H]

  useFrame((state, dt) => {
    if (!long.length) return
    const now = state.clock.elapsedTime
    let li = 0
    st.forEach((b, i) => {
      b.d += b.v * Math.min(dt, 1 / 30)
      const path = long[b.path]
      const total = path.cum[path.cum.length - 1]
      if (b.d - b.len > total) Object.assign(b, fresh())
      if (now > b.next) { b.next = now + 0.04 + Math.random() * 0.08; b.jitter = b.jitter.map(() => Math.random() - 0.5); b.on = Math.random() > 0.28 } // parpadeo
      const out: [number, number][] = []
      for (let m = 0; m < BOLT_PTS; m++) {
        const k = m / (BOLT_PTS - 1)
        const dist = b.d - b.len + k * b.len
        const { p, n } = sample(path.pts, path.cum, dist)
        const j = b.jitter[m] * 2 * b.amp * Math.sin(k * Math.PI)
        out.push(b.on && dist >= 0 && dist <= total ? toWorld([p[0] + n[0] * j, p[1] + n[1] * j]) : [1e4, 1e4])
      }
      out.forEach(([x, y], m) => {
        const o = (i * BOLT_PTS + m) * 3
        dotPos[o] = x; dotPos[o + 1] = y; dotPos[o + 2] = 0.05
        if (m < BOLT_PTS - 1) {
          let [x2, y2] = out[m + 1]
          if (x > 1e3 || x2 > 1e3) { x2 = x; y2 = y }
          linePos[li++] = x; linePos[li++] = y; linePos[li++] = 0.05
          linePos[li++] = x2; linePos[li++] = y2; linePos[li++] = 0.05
        }
      })
    })
    lineGeo.attributes.position.needsUpdate = true
    dotGeo.attributes.position.needsUpdate = true
  })

  return (
    <group visible={!hidden}>
      <lineSegments geometry={lineGeo} frustumCulled={false}>
        <lineBasicMaterial color="#d6e4ff" transparent opacity={0.9} blending={THREE.AdditiveBlending} depthTest={false} depthWrite={false} />
      </lineSegments>
      <points geometry={dotGeo} frustumCulled={false}>
        <pointsMaterial map={tex} color="#7ba7ff" size={7} sizeAttenuation={false} transparent opacity={0.7} depthWrite={false} depthTest={false} blending={THREE.AdditiveBlending} />
      </points>
    </group>
  )
}

const TRAIL_MAX = 56
const TRAIL_LIFE = 2.2 // segundos que tarda en apagarse la estela

/** Estela cibernética: el recorrido del mouse se "ajusta" a una rejilla y avanza en ángulos rectos, como una pista de circuito por la que viaja la señal. */
function Trail({ W, H, hidden }: { W: number; H: number; hidden: boolean }) {
  const tex = useMemo(glowTexture, [])
  const pts = useRef<{ x: number; y: number; t: number }[]>([])
  const grid = H / 34
  const segPos = useMemo(() => new Float32Array(TRAIL_MAX * 2 * 2 * 3), [])
  const segCol = useMemo(() => new Float32Array(TRAIL_MAX * 2 * 2 * 3), [])
  const nodePos = useMemo(() => new Float32Array(TRAIL_MAX * 3), [])
  const nodeCol = useMemo(() => new Float32Array(TRAIL_MAX * 3), [])
  const lineGeo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(segPos, 3))
    g.setAttribute('color', new THREE.BufferAttribute(segCol, 3))
    g.setDrawRange(0, 0)
    return g
  }, [segPos, segCol])
  const nodeGeo = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(nodePos, 3)); g.setAttribute('color', new THREE.BufferAttribute(nodeCol, 3)); g.setDrawRange(0, 0); return g }, [nodePos, nodeCol])
  const clock = useRef(0)

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const x = Math.round(((e.clientX / innerWidth - 0.5) * W) / grid) * grid
      const y = Math.round(((0.5 - e.clientY / innerHeight) * H) / grid) * grid
      const last = pts.current[pts.current.length - 1]
      if (last && last.x === x && last.y === y) return
      pts.current.push({ x, y, t: clock.current })
      if (pts.current.length > TRAIL_MAX) pts.current.shift()
    }
    addEventListener('pointermove', move, { passive: true })
    return () => removeEventListener('pointermove', move)
  }, [W, H, grid])

  useFrame((state) => {
    const now = state.clock.elapsedTime
    clock.current = now
    const a = pts.current
    while (a.length && now - a[0].t > TRAIL_LIFE) a.shift()
    let n = 0
    const flick = 0.75 + Math.random() * 0.25
    const put = (x: number, y: number, k: number) => {
      segPos[n * 3] = x; segPos[n * 3 + 1] = y; segPos[n * 3 + 2] = 0.06
      segCol[n * 3] = 0.6 * k; segCol[n * 3 + 1] = 0.8 * k; segCol[n * 3 + 2] = 1 * k
      n++
    }
    for (let i = 1; i < a.length; i++) {
      const p = a[i - 1], q = a[i]
      const k = Math.max(0, 1 - (now - q.t) / TRAIL_LIFE) * flick
      const k0 = Math.max(0, 1 - (now - p.t) / TRAIL_LIFE) * flick
      // codo: primero en horizontal y luego en vertical (como una pista de placa)
      put(p.x, p.y, k0); put(q.x, p.y, (k0 + k) / 2)
      put(q.x, p.y, (k0 + k) / 2); put(q.x, q.y, k)
    }
    lineGeo.setDrawRange(0, n)
    lineGeo.attributes.position.needsUpdate = true
    lineGeo.attributes.color.needsUpdate = true
    a.forEach((q, i) => {
      const k = Math.max(0, 1 - (now - q.t) / TRAIL_LIFE) * (i === a.length - 1 ? 1.6 : 1)
      nodePos[i * 3] = q.x; nodePos[i * 3 + 1] = q.y; nodePos[i * 3 + 2] = 0.07
      nodeCol[i * 3] = 0.6 * k; nodeCol[i * 3 + 1] = 0.78 * k; nodeCol[i * 3 + 2] = k
    })
    nodeGeo.setDrawRange(0, a.length)
    nodeGeo.attributes.position.needsUpdate = true
    nodeGeo.attributes.color.needsUpdate = true
  })

  return (
    <group visible={!hidden}>
      <lineSegments geometry={lineGeo} frustumCulled={false}>
        <lineBasicMaterial vertexColors transparent blending={THREE.AdditiveBlending} depthTest={false} depthWrite={false} />
      </lineSegments>
      <points geometry={nodeGeo} frustumCulled={false}>
        <pointsMaterial map={tex} vertexColors size={20} sizeAttenuation={false} transparent depthWrite={false} depthTest={false} blending={THREE.AdditiveBlending} />
      </points>
    </group>
  )
}

function Wall({ impact, onDone }: { impact: Impact | null; onDone: () => void }) {
  const { viewport } = useThree()
  const W = viewport.width
  const H = viewport.height
  const shards = useMemo(() => buildShards(W, H), [W, H])
  const meshes = useRef<(THREE.Mesh | null)[]>([])
  const started = useRef(false)
  const t0 = useRef(0)
  const finished = useRef(false)

  const board = useMemo(() => buildBoard(W, H), [W, H])
  const material = useMemo(() => new THREE.MeshBasicMaterial({ color: '#040407', toneMapped: false }), [])

  useFrame((state, dt) => {
    if (!impact) return
    if (!started.current) {
      started.current = true
      t0.current = state.clock.elapsedTime
      const ix = (impact.x * W) / 2
      const iy = (impact.y * H) / 2
      shards.forEach((s) => {
        const dir = new THREE.Vector3(s.pos.x - ix, s.pos.y - iy, 0)
        const dist = dir.length() || 0.001
        dir.normalize()
        const power = 16 / (1 + dist * 0.35) + Math.random() * 3
        s.vel.set(dir.x * power, dir.y * power, 3 + Math.random() * 7)
      })
    }
    const d = Math.min(dt, 1 / 30)
    shards.forEach((s, i) => {
      const m = meshes.current[i]
      if (!m) return
      s.vel.y -= 16 * d
      s.pos.addScaledVector(s.vel, d)
      m.position.copy(s.pos)
      m.rotation.x += s.spin.x * d
      m.rotation.y += s.spin.y * d
      m.rotation.z += s.spin.z * d
    })
    if (!finished.current && state.clock.elapsedTime - t0.current > 1.5) {
      finished.current = true
      onDone()
    }
  })

  return (
    <>
      <Bolts board={board} W={W} H={H} hidden={!!impact} />
      <Trail W={W} H={H} hidden={!!impact} />
      {shards.map((s, i) => (
        <mesh key={i} ref={(el) => { meshes.current[i] = el }} geometry={s.geo} material={material} position={s.pos} />
      ))}
    </>
  )
}

export default function Shatter({ impact, onReady, onDone }: { impact: Impact | null; onReady: () => void; onDone: () => void }) {
  return (
    <Canvas
      className="banner__canvas"
      camera={{ position: [0, 0, 10], fov: 40 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => { gl.setClearColor('#040407'); onReady() }}
    >
      <Wall impact={impact} onDone={onDone} />
    </Canvas>
  )
}
