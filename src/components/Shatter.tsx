import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

export type Impact = { x: number; y: number } // coordenadas normalizadas (-1..1)

type Shard = { geo: THREE.BufferGeometry; pos: THREE.Vector3; vel: THREE.Vector3; spin: THREE.Vector3 }

function makeShard(tri: THREE.Vector2[], size: number): Shard {
  const cen = new THREE.Vector2().add(tri[0]).add(tri[1]).add(tri[2]).multiplyScalar(1 / 3)
  let [a, b, c] = tri.map((p) => p.clone().sub(cen))
  if ((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) < 0) [b, c] = [c, b]
  // La mayoría de los fragmentos tienen una púa corta; unos pocos, una larga.
  const h = size * (0.25 + Math.random() * 0.5) * (Math.random() < 0.15 ? 2.4 : 1)
  const v = (p: THREE.Vector2, z = 0) => [p.x, p.y, z]
  const apex = [0, 0, h]
  const pts = [...v(a), ...v(b), ...apex, ...v(b), ...v(c), ...apex, ...v(c), ...v(a), ...apex, ...v(a), ...v(c), ...v(b)]
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
  geo.computeVertexNormals()
  return {
    geo,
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
    () => new THREE.MeshStandardMaterial({ color: '#20232a', metalness: 0.92, roughness: 0.34, envMapIntensity: 0.55 }),
    [],
  )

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
      <ambientLight intensity={0.15} />
      <directionalLight position={[-4, 5, 7]} intensity={1.1} />
      <pointLight ref={light} color="#3b7ddd" intensity={60} distance={14} decay={2} />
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
      onCreated={({ gl }) => { gl.setClearColor('#0b0c0e'); onReady() }}
    >
      <Wall impact={impact} onDone={onDone} />
    </Canvas>
  )
}
