import { useEffect, useRef } from 'react'
import { useMotionOn } from '../hooks/usePrefs'

/** Cursor de terminal (bloque parpadeante) para punteros finos; con animaciones apagadas o en táctil no existe. */
export default function TerminalCursor() {
  const on = useMotionOn()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches
    const el = ref.current
    if (!on || !fine || !el) return
    const root = document.documentElement
    root.classList.add('cursor-on')
    let x = -100, y = -100, raf = 0
    const draw = () => { el.style.transform = `translate3d(${x}px, ${y}px, 0)`; raf = 0 }
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY
      const t = e.target as Element | null
      // Dentro de un <dialog> (capa superior) se usa el cursor nativo.
      if (t?.closest('dialog')) root.dataset.native = '1'; else delete root.dataset.native
      el.dataset.hot = t?.closest('a, button, summary, .cert, .project') ? '1' : '0'
      el.dataset.show = '1'
      if (!raf) raf = requestAnimationFrame(draw)
    }
    const leave = () => { el.dataset.show = '0' }
    const down = () => { el.dataset.down = '1' }
    const up = () => { el.dataset.down = '0' }
    addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerleave', leave)
    addEventListener('pointerdown', down)
    addEventListener('pointerup', up)
    return () => {
      removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', leave)
      removeEventListener('pointerdown', down)
      removeEventListener('pointerup', up)
      cancelAnimationFrame(raf)
      root.classList.remove('cursor-on')
      delete root.dataset.native
    }
  }, [on])

  if (!on) return null
  return <div ref={ref} className="tcursor" data-show="0" data-hot="0" aria-hidden="true"><i /></div>
}
