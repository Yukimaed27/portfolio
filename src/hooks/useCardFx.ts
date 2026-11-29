import { useEffect } from 'react'
import type { RefObject } from 'react'

/**
 * Efecto de tarjetas estilo Lusion: inclinación 3D siguiendo al puntero, brillo que acompaña y,
 * opcionalmente, una distorsión (feDisplacementMap) de la portada que se asienta al entrar y se disipa al salir.
 * Solo con puntero fino, hover y animaciones activas.
 */
export function useCardFx(container: RefObject<HTMLElement | null>, selector: string, warpFilterId?: string, warpTarget = '.project__cover') {
  useEffect(() => {
    const root = container.current
    if (!root) return
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches
    if (!fine) return
    let raf = 0
    let active: HTMLElement | null = null
    let amount = 0
    let target = 0
    const disp = warpFilterId ? document.querySelector<SVGFEDisplacementMapElement>(`#${warpFilterId} feDisplacementMap`) : null

    const loop = () => {
      amount += (target - amount) * 0.12
      disp?.setAttribute('scale', amount.toFixed(2))
      if (active && warpFilterId) {
        const cover = active.querySelector<HTMLElement>(warpTarget)
        if (cover) cover.style.filter = amount > 0.4 ? `url(#${warpFilterId})` : ''
      }
      if (target === 0 && amount < 0.2) { raf = 0; return }
      raf = requestAnimationFrame(loop)
    }
    const start = () => { if (!raf) raf = requestAnimationFrame(loop) }
    const motionOn = () => document.documentElement.dataset.motion !== 'off'

    const move = (e: PointerEvent) => {
      if (!motionOn()) return
      const card = (e.target as HTMLElement).closest<HTMLElement>(selector)
      if (!card || !root.contains(card)) return
      const r = card.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height
      card.style.setProperty('--rx', `${((0.5 - y) * 7).toFixed(2)}deg`)
      card.style.setProperty('--ry', `${((x - 0.5) * 9).toFixed(2)}deg`)
      card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`)
      card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`)
    }
    const over = (e: PointerEvent) => {
      if (!motionOn()) return
      const card = (e.target as HTMLElement).closest<HTMLElement>(selector)
      if (!card || card === active) return
      if (active) { const c = active.querySelector<HTMLElement>(warpTarget); if (c) c.style.filter = '' }
      active = card
      if (warpFilterId) { amount = 22; target = 5; start() } // sacudida inicial que se asienta
    }
    const leave = (e: PointerEvent) => {
      const card = (e.target as HTMLElement).closest<HTMLElement>(selector)
      if (!card) return
      card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg')
      if (card === active) { target = 0; start() }
    }
    root.addEventListener('pointermove', move)
    root.addEventListener('pointerover', over)
    root.addEventListener('pointerout', leave)
    return () => {
      root.removeEventListener('pointermove', move)
      root.removeEventListener('pointerover', over)
      root.removeEventListener('pointerout', leave)
      cancelAnimationFrame(raf)
    }
  }, [container, selector, warpFilterId, warpTarget])
}
