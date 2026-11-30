import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMotionOn } from '../hooks/usePrefs'
import { cumulative, generatePCB, sample, type Pt } from '../lib/pcb'
import type { Impact } from './Shatter'

const Shatter = lazy(() => import('./Shatter'))

const WEEK = 7 * 24 * 60 * 60 * 1000
const KEY = 'bannerBrokenAt'
const IDLE_MS = 8000
const COUNT_FROM = 5

/** El banner se muestra una vez por semana por visitante. `?banner` lo fuerza (útil para probar). */
export function shouldShowBanner(): boolean {
  if (document.documentElement.dataset.motion === 'off') return false
  if (new URLSearchParams(location.search).has('banner')) return true
  try {
    const at = Number(localStorage.getItem(KEY))
    const now = Date.now()
    return !(Number.isFinite(at) && at > 0 && at <= now && now - at < WEEK)
  } catch { return true }
}

/** Rayos para la versión ligera: polilíneas dentadas sobre pistas largas, animadas con stroke-dasharray en CSS. */
function makeBolts(traces: Pt[][], n: number): string[] {
  const long = traces.map((pts) => ({ pts, cum: cumulative(pts) })).filter((t) => t.cum[t.cum.length - 1] > 500)
  const out: string[] = []
  for (let i = 0; i < n && long.length; i++) {
    const t = long[Math.floor(Math.random() * long.length)]
    const total = t.cum[t.cum.length - 1]
    const pts: string[] = []
    for (let d = 0; d <= total; d += 16) {
      const { p, n: nv } = sample(t.pts, t.cum, d)
      const j = (Math.random() - 0.5) * 9
      pts.push(`${(p[0] + nv[0] * j).toFixed(1)},${(p[1] + nv[1] * j).toFixed(1)}`)
    }
    out.push(pts.join(' '))
  }
  return out
}

type Props = { onBreak: () => void; onGone: () => void }

export default function Banner({ onBreak, onGone }: Props) {
  const { t } = useTranslation()
  const motion = useMotionOn()
  const lite = useMemo(() => matchMedia('(max-width: 720px), (pointer: coarse)').matches, [])
  const [impact, setImpact] = useState<Impact | null>(null)
  const [twist, setTwist] = useState<{ r: number; y: number; s: number }[]>([])
  const [count, setCount] = useState<number | null>(null)
  const [ready, setReady] = useState(false)
  const broken = useRef(false)
  const gone = useRef(false)

  // Versión ligera (móvil, vertical): fondo negro con pequeños parpadeos SVG que recorren pistas invisibles.
  const [bolts, setBolts] = useState<string[]>([])
  useEffect(() => {
    if (!lite) return
    const { traces } = generatePCB(780, 1688, 150, false)
    setBolts(makeBolts(traces, 34))
  }, [lite])

  const finish = useCallback(() => {
    if (gone.current) return
    gone.current = true
    onGone()
  }, [onGone])

  const breakNow = useCallback((at: Impact) => {
    if (broken.current) return
    broken.current = true
    try { localStorage.setItem(KEY, String(Date.now())) } catch { /* sin almacenamiento */ }
    setCount(null)
    // Cada letra se tuerce de forma aleatoria al romper (distinto en cada clic).
    setTwist(Array.from({ length: 40 }, () => ({ r: (Math.random() - 0.5) * 34, y: (Math.random() - 0.5) * 0.3, s: 0.9 + Math.random() * 0.35 })))
    setImpact(at)
    onBreak()
    if (lite) window.setTimeout(finish, 1500)
  }, [onBreak, lite, finish])

  // Con las animaciones apagadas no hay banner.
  useEffect(() => { if (!motion) { broken.current = true; onBreak(); finish() } }, [motion, onBreak, finish])

  // Bloquea el scroll mientras el banner está.
  useEffect(() => {
    const el = document.documentElement
    const prev = el.style.overflow
    el.style.overflow = 'hidden'
    return () => { el.style.overflow = prev }
  }, [])

  // Cualquier reacción (click, toque, scroll, tecla) rompe el banner al instante.
  useEffect(() => {
    const point = (e: Event): Impact => {
      const p = e instanceof PointerEvent ? e : null
      return p
        ? { x: (p.clientX / innerWidth) * 2 - 1, y: -(p.clientY / innerHeight) * 2 + 1 }
        : { x: (Math.random() - 0.5) * 0.4, y: (Math.random() - 0.5) * 0.4 }
    }
    const handler = (e: Event) => breakNow(point(e))
    const events = ['pointerdown', 'wheel', 'touchstart', 'keydown'] as const
    events.forEach((n) => addEventListener(n, handler, { passive: true }))
    return () => events.forEach((n) => removeEventListener(n, handler))
  }, [breakNow])

  // Inactividad: a los 8 s aparece "¿Estás ahí?" y una cuenta de 5 s rompe el banner solo.
  useEffect(() => {
    if (!motion || (!lite && !ready)) return // el reloj de inactividad empieza cuando el muro ya se ve
    let tick = 0
    const idle = window.setTimeout(() => {
      let n = COUNT_FROM
      setCount(n)
      tick = window.setInterval(() => {
        n -= 1
        if (n <= 0) { clearInterval(tick); breakNow({ x: 0, y: 0 }) } else setCount(n)
      }, 1000)
    }, IDLE_MS)
    return () => { clearTimeout(idle); clearInterval(tick) }
  }, [motion, lite, ready, breakNow])

  return (
    <div className={`banner${impact ? ' banner--breaking' : ''}${lite ? ' banner--lite' : ''}`} role="dialog" aria-modal="true" aria-label={t('banner.enter')}>
      {lite ? (
        <>
          <div className="banner__half banner__half--a" />
          <div className="banner__half banner__half--b" />
          {bolts.length > 0 && (
            <svg className="banner__bolts" viewBox="0 0 780 1688" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
              {bolts.map((pts, i) => (
                <polyline key={i} points={pts} className="bolt" style={{ animationDelay: `-${(i * 0.77) % 5}s`, animationDuration: `${1.8 + (i % 5) * 0.6}s` }} />
              ))}
            </svg>
          )}
        </>
      ) : (
        <Suspense fallback={null}>
          <div className={`banner__stage${ready ? ' is-ready' : ''}`}>
            <Shatter impact={impact} onReady={() => setReady(true)} onDone={finish} />
          </div>
        </Suspense>
      )}
      <div className="banner__content">
        <img className="banner__emblem" src="/brand/emblem.png" alt="" width="320" height="294" />
        {impact ? (
          <p className="banner__name banner__name--slam" aria-label={t('banner.go')}>
            {Array.from(t('banner.go')).map((ch, i) => {
              const w = twist[i % twist.length] ?? { r: 0, y: 0, s: 1 }
              return <span key={i} aria-hidden="true" style={{ '--r': `${w.r.toFixed(1)}deg`, '--y': `${w.y.toFixed(2)}em`, '--s': w.s.toFixed(2), '--i': i } as React.CSSProperties}>{ch === ' ' ? '\u00a0' : ch}</span>
            })}
          </p>
        ) : (
          <p className="banner__name">{t('banner.hint')}</p>
        )}
        {count !== null && !impact && (
          <div className="banner__alert" role="alert">
            <p>{t('banner.idle')}</p>
            <p className="banner__count">{t('banner.countdown', { n: count })}</p>
          </div>
        )}
        <button className="sr-only" autoFocus onClick={() => breakNow({ x: 0, y: 0 })}>{t('banner.enter')}</button>
      </div>
    </div>
  )
}
