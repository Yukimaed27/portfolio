import { useEffect } from 'react'
import 'lenis/dist/lenis.css'
import { setLenis } from '../lib/scroll'
import { useMotionOn } from './usePrefs'

/** Scroll suave con Lenis: solo con animaciones activas y puntero fino (no en táctil). */
export function useSmoothScroll() {
  const motion = useMotionOn()
  useEffect(() => {
    if (!motion || matchMedia('(pointer: coarse)').matches) return
    let cancelled = false
    let raf = 0
    let destroy = () => {}
    import('lenis').then(({ default: Lenis }) => {
      if (cancelled) return
      const lenis = new Lenis({ lerp: 0.1 })
      setLenis(lenis)
      const loop = (t: number) => { lenis.raf(t); raf = requestAnimationFrame(loop) }
      raf = requestAnimationFrame(loop)
      destroy = () => { setLenis(null); lenis.destroy() }
    })
    return () => { cancelled = true; cancelAnimationFrame(raf); destroy() }
  }, [motion])
}

export function useMediaQuery(query: string) {
  return typeof matchMedia === 'undefined' ? false : matchMedia(query).matches
}
