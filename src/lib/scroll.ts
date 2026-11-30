import type Lenis from 'lenis'

let lenis: Lenis | null = null
/** El hook de scroll suave registra aquí su instancia para que los clics del menú usen el mismo motor (un solo scroll suave, sin pelear con el nativo). */
export function setLenis(l: Lenis | null) { lenis = l }

function goTo(top: number) {
  const off = document.documentElement.dataset.motion === 'off'
  if (lenis && !off) lenis.scrollTo(top, { duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 4) })
  else window.scrollTo({ top, behavior: off ? 'auto' : 'smooth' })
}

/** Sube al inicio de la página (suave, o instantáneo con animaciones apagadas) y limpia el hash. Lo usan el dragón del menú y la tarjeta del propio Portfolio. */
export function scrollToTop() {
  goTo(0)
  history.replaceState(null, '', location.pathname + location.search)
}

/** Lleva a una sección sin dejar `#seccion` en la dirección (solo desplaza la página). */
export function scrollToSection(id: string) {
  if (id === 'home') return scrollToTop()
  const el = document.getElementById(id)
  if (!el) return
  goTo(el.getBoundingClientRect().top + window.scrollY)
  history.replaceState(null, '', location.pathname + location.search)
}
