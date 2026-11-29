import { useEffect, useRef, useState } from 'react'
import { useMotionOn } from '../hooks/usePrefs'

/** Cifra que cuenta hacia arriba cuando `run` es verdadero y está visible. */
export default function Counter({ to, run = true, suffix = '' }: { to: number; run?: boolean; suffix?: string }) {
  const motion = useMotionOn()
  const ref = useRef<HTMLSpanElement>(null)
  const [visible, setVisible] = useState(false)
  const [v, setV] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!motion) return
    if (!(run && visible)) { setV(0); return }
    let raf = 0
    const t0 = performance.now()
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / 1100)
      setV(Math.round(to * (1 - Math.pow(1 - p, 4))))
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [run, visible, to, motion])

  return <span ref={ref}>{motion ? v : to}{suffix}</span>
}
