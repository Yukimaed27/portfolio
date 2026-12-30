import { useEffect, useRef } from 'react'
import { useMotionOn } from '../hooks/usePrefs'

/** Capa de onda: dos formas (a, b) entre las que la curva fluye; sin animación queda en la forma a. */
/** Todas las ondas comparten la misma forma y tamaño; solo cambian el desplazamiento vertical, el desfase y el grosor. */
type Layer = { dy: number; phase: number; dur: number; w: number; o: number }

const A = 'M-60 120 C 120 30, 300 40, 460 105 S 760 175, 920 100 S 1120 40, 1260 80'
const B = 'M-60 95 C 140 125, 320 150, 480 100 S 780 40, 940 110 S 1130 150, 1260 105'

const LAYERS: Layer[] = [
  { dy: 0, phase: 0, dur: 12, w: 2.4, o: 0.95 },
  { dy: 18, phase: 4, dur: 12, w: 1.8, o: 0.7 },
]

const SPLINE = '0.45 0 0.55 1; 0.45 0 0.55 1'

function Morph({ from, to, dur, phase = 0 }: { from: string; to: string; dur: number; phase?: number }) {
  return <animate attributeName="d" dur={`${dur}s`} begin={`-${phase}s`} repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines={SPLINE} values={`${from};${to};${from}`} />
}

export default function Wave({ className }: { className?: string }) {
  const motion = useMotionOn()
  const svg = useRef<SVGSVGElement>(null)
  // Las ondas se morfean con SMIL en el hilo principal: fuera de pantalla se pausan.
  useEffect(() => {
    const el = svg.current
    if (!el || !motion || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) el.unpauseAnimations(); else el.pauseAnimations() }, { rootMargin: '80px' })
    io.observe(el)
    return () => io.disconnect()
  }, [motion])
  const area = (d: string) => `${d} L 1260 200 L -60 200 Z`
  return (
    <svg ref={svg} className={className} viewBox="0 0 1200 200" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="wv-stroke" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" style={{ stopColor: 'var(--accent)', stopOpacity: 0 }} />
          <stop offset="0.28" style={{ stopColor: 'var(--accent)' }} />
          <stop offset="0.72" style={{ stopColor: 'var(--accent-2)' }} />
          <stop offset="1" style={{ stopColor: 'var(--accent-2)', stopOpacity: 0 }} />
        </linearGradient>
        <linearGradient id="wv-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--accent)', stopOpacity: 0.2 }} />
          <stop offset="1" style={{ stopColor: 'var(--accent)', stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      <path className="wv-area" d={area(A)} fill="url(#wv-fill)">
        {motion && <Morph from={area(A)} to={area(B)} dur={12} />}
      </path>
      <path className="wv-glow" d={A}>
        {motion && <Morph from={A} to={B} dur={12} />}
      </path>
      {LAYERS.map((l, i) => (
        <path key={i} className="wv-line" d={A} strokeWidth={l.w} opacity={l.o} transform={`translate(0 ${l.dy})`}>
          {motion && <Morph from={A} to={B} dur={l.dur} phase={l.phase} />}
        </path>
      ))}
    </svg>
  )
}
