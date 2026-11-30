export const LINKS = {
  linkedin: 'https://www.linkedin.com/in/yohaldo-edmundo-vega-quinto-a03299286/',
  github: 'https://github.com/Yukimaed27',
} as const

/** Usuario de Discord (Discord no tiene URL por nombre: el botón copia el nick). */
export const DISCORD_NICK = 'Yukastael'

export const GITHUB_USER = 'Yukimaed27'

/** Nombres de repositorios a mostrar en Skills. Vacío = todos los públicos que no sean forks. Ej.: ['mi-repo', 'otro-repo'] */
export const PINNED_REPOS: string[] = []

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
