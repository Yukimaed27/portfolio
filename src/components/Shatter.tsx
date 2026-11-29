import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

export type Impact = { x: number; y: number } // coordenadas normalizadas (-1..1)

type Shard = { geo: THREE.BufferGeometry; edge: THREE.BufferGeometry; pts: THREE.Vector2[]; pos: THREE.Vector3; vel: THREE.Vector3; spin: THREE.Vector3 }

function makeShard(tri: THREE.Vector2[], size: number): Shard {
  const cen = new THREE.Vector2().add(tri[0]).add(tri[1]).add(tri[2]).multiplyScalar(1 / 3)
  let [a, b, c] = tri.map((p) => p.clone().sub(cen))
  if ((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) < 0) [b, c] = [c, b]
  // La mayoría de los fragmentos tienen una púa corta; unos pocos, una larga.
  const h = size * (0.12 + Math.random() * 0.22) * (Math.random() < 0.1 ? 1.8 : 1)
  const v = (p: THREE.Vector2, z = 0) => [p.x, p.y, z]
  const apex = [0, 0, h]
  const pts = [...v(a), ...v(b), ...apex, ...v(b), ...v(c), ...apex, ...v(c), ...v(a), ...apex, ...v(a), ...v(c), ...v(b)]
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
  geo.computeVertexNormals()
  const edge = new THREE.BufferGeometry()
  edge.setAttribute('position', new THREE.Float32BufferAttribute([...v(a, 0.01), ...v(b, 0.01), ...v(c, 0.01)], 3))
  return {
    geo,
    edge,
    pts: [a, b, c],
    pos: new THREE.Vector3(cen.x, cen.y, 0),
    vel: new THREE.Vector3(),
    spin: new THREE.Vector3((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12, (Math.random() - 0.5) * 8),
  }
}

function buildShards(W: number, H: number): Shard[] {
  const rows = 9
  const cols = Math.max(10, Math.round((rows * W) / H))
  const cw = W / cols
  const ch = H / rows
  const grid: THREE.Vector2[][] = []
  for (let r = 0; r <= rows; r++) {
    const row: THREE.Vector2[] = []
    for (let c = 0; c <= cols; c++) {
      let x = -W / 2 + c * cw
      let y = -H / 2 + r * ch
      if (c > 0 && c < cols) x += (Math.random() - 0.5) * cw * 0.7
      if (r > 0 && r < rows) y += (Math.random() - 0.5) * ch * 0.7
      row.push(new THREE.Vector2(x, y))
    }
    grid.push(row)
  }
  const size = Math.min(cw, ch)
  const out: Shard[] = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = grid[r][c], b = grid[r][c + 1], d = grid[r + 1][c], e = grid[r + 1][c + 1]
      const tris = Math.random() < 0.5 ? [[a, b, e], [a, e, d]] : [[a, b, d], [b, e, d]]
      tris.forEach((t) => out.push(makeShard(t, size)))
    }
  }
  return out
}

/** Grafo de vértices del muro: las chispas caminan de un vértice a otro por las aristas. */
type Graph = { pts: THREE.Vector2[]; nb: number[][] }
function buildGraph(shards: Shard[]): Graph {
  const idx = new Map<string, number>()
  const pts: THREE.Vector2[] = []
  const nb: Set<number>[] = []
  const id = (p: THREE.Vector2) => {
    const k = `${Math.round(p.x * 500)},${Math.round(p.y * 500)}`
    let i = idx.get(k)
    if (i === undefined) { i = pts.length; idx.set(k, i); pts.push(p.clone()); nb.push(new Set()) }
    return i
  }
  shards.forEach((s) => {
    const w = s.pts.map((p) => id(p.clone().add(new THREE.Vector2(s.pos.x, s.pos.y))))
    for (let i = 0; i < 3; i++) { const a = w[i], b = w[(i + 1) % 3]; nb[a].add(b); nb[b].add(a) }
  })
  return { pts, nb: nb.map((n) => [...n]) }
}

const TRAIL = 9
const SPARKS = 16

function glowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')!
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  r.addColorStop(0, 'rgba(255,255,255,1)')
  r.addColorStop(0.25, 'rgba(255,255,255,0.55)')
  r.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(c)
}

function Sparks({ graph, hidden }: { graph: Graph; hidden: boolean }) {
  const ref = useRef<THREE.Points>(null)
  const tex = useMemo(glowTexture, [])
  const st = useMemo(
    () => Array.from({ length: SPARKS }, (_, i) => {
      const a = Math.floor(Math.random() * graph.pts.length)
      return { a, b: graph.nb[a][0] ?? a, t: Math.random(), v: 0.9 + Math.random() * 1.3, hue: i % 2, hist: Array.from({ length: TRAIL }, () => new THREE.Vector3(1e4, 1e4, 0)) }
    }),
    [graph],
  )
  const pos = useMemo(() => new Float32Array(SPARKS * TRAIL * 3), [])
  const col = useMemo(() => new Float32Array(SPARKS * TRAIL * 3), [])
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    return g
  }, [pos, col])
  const violet = useMemo(() => new THREE.Color('#9a86ff'), [])
  const blue = useMemo(() => new THREE.Color('#4d8dff'), [])

  useFrame((_, dt) => {
    const d = Math.min(dt, 1 / 30)
    st.forEach((s, i) => {
      const A = graph.pts[s.a], B = graph.pts[s.b]
      const len = A.distanceTo(B) || 1
      s.t += (s.v * d) / len
      while (s.t >= 1) {
        s.t -= 1
        const prev = s.a
        s.a = s.b
        const opts = graph.nb[s.a].filter((n) => n !== prev)
        const list = opts.length ? opts : graph.nb[s.a]
        s.b = list[Math.floor(Math.random() * list.length)]
      }
      const a = graph.pts[s.a], b = graph.pts[s.b]
      s.hist.pop()
      s.hist.unshift(new THREE.Vector3(a.x + (b.x - a.x) * s.t, a.y + (b.y - a.y) * s.t, 0.05))
      const c = s.hue ? blue : violet
      s.hist.forEach((h, k) => {
        const o = (i * TRAIL + k) * 3
        pos[o] = h.x; pos[o + 1] = h.y; pos[o + 2] = h.z
        const f = Math.pow(1 - k / TRAIL, 2.2) * 0.85
        col[o] = c.r * f; col[o + 1] = c.g * f; col[o + 2] = c.b * f
      })
    })
    geo.attributes.position.needsUpdate = true
    geo.attributes.color.needsUpdate = true
  })

  return (
    <points ref={ref} geometry={geo} visible={!hidden} frustumCulled={false}>
      <pointsMaterial map={tex} size={16} sizeAttenuation={false} vertexColors transparent depthWrite={false} depthTest={false} blending={THREE.AdditiveBlending} />
    </points>
  )
}

function Wall({ impact, onDone }: { impact: Impact | null; onDone: () => void }) {
  const { viewport, gl, scene } = useThree()
  const W = viewport.width
  const H = viewport.height
  const shards = useMemo(() => buildShards(W, H), [W, H])
  const meshes = useRef<(THREE.Mesh | null)[]>([])
  const light = useRef<THREE.PointLight>(null)
  const started = useRef(false)
  const t0 = useRef(0)
  const finished = useRef(false)

  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#0f0c1f', metalness: 1, roughness: 0.3, envMapIntensity: 0.32, flatShading: true }),
    [],
  )
  const edgeMat = useMemo(() => new THREE.LineBasicMaterial({ color: '#7f6ee8', transparent: true, opacity: 0.32 }), [])
  const graph = useMemo(() => buildGraph(shards), [shards])

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = env
    return () => { scene.environment = null; env.dispose(); pmrem.dispose() }
  }, [gl, scene])

  useFrame((state, dt) => {
    light.current?.position.set((state.pointer.x * W) / 2, (state.pointer.y * H) / 2, 3.5)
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
      <ambientLight intensity={0.1} />
      <directionalLight position={[-4, 5, 7]} intensity={0.55} />
      <pointLight ref={light} color="#8f7bff" intensity={40} distance={14} decay={2} />
      <pointLight position={[W * 0.35, -H * 0.35, 4]} color="#3d7bff" intensity={14} distance={16} decay={2} />
      <Sparks graph={graph} hidden={!!impact} />
      {shards.map((s, i) => (
        <mesh key={i} ref={(el) => { meshes.current[i] = el }} geometry={s.geo} material={material} position={s.pos}>
          <lineLoop geometry={s.edge} material={edgeMat} />
        </mesh>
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
      onCreated={({ gl }) => { gl.setClearColor('#08080d'); onReady() }}
    >
      <Wall impact={impact} onDone={onDone} />
    </Canvas>
  )
}
