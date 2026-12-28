import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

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

function Wall({ impact, onDone }: { impact: Impact | null; onDone: () => void }) {
  const { viewport } = useThree()
  const W = viewport.width
  const H = viewport.height
  const shards = useMemo(() => buildShards(W, H), [W, H])
  const meshes = useRef<(THREE.Mesh | null)[]>([])
  const started = useRef(false)
  const t0 = useRef(0)
  const finished = useRef(false)

  const material = useMemo(() => new THREE.MeshBasicMaterial({ color: '#05070d', toneMapped: false }), [])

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
      onCreated={({ gl }) => { gl.setClearColor('#05070d'); onReady() }}
    >
      <Wall impact={impact} onDone={onDone} />
    </Canvas>
  )
}
