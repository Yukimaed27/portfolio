export const LINKS = {
  linkedin: 'https://www.linkedin.com/in/yohaldo-edmundo-vega-quinto-a03299286/',
  github: 'https://github.com/Yukimaed27',
} as const

export const GITHUB_USER = 'Yukimaed27'

/**
 * El correo nunca se muestra como texto: se arma al hacer clic.
 * Vive en VITE_CONTACT_EMAIL_B64 (base64) para que no aparezca en claro en el código publicado.
 */
export function openMail() {
  const b64 = import.meta.env.VITE_CONTACT_EMAIL_B64
  if (!b64) return
  try {
    const addr = atob(b64)
    if (/^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(addr)) window.location.href = `mailto:${addr}`
  } catch { /* variable mal formada: no hace nada */ }
}
