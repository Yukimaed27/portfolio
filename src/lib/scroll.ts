/** Sube al inicio de la página (suave, o instantáneo con animaciones apagadas) y limpia el hash. Lo usan el dragón del menú y la tarjeta del propio Portfolio. */
export function scrollToTop() {
  const off = document.documentElement.dataset.motion === 'off'
  window.scrollTo({ top: 0, behavior: off ? 'auto' : 'smooth' })
  history.replaceState(null, '', location.pathname + location.search)
}
