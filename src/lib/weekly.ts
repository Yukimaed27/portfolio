/** Cosas que se muestran una sola vez por semana y por visitante (el banner y la terminal de arranque). */
const WEEK = 7 * 24 * 60 * 60 * 1000

/** ¿Ya se vio hace menos de una semana? Sin almacenamiento disponible se considera que no. */
export function seenThisWeek(key: string): boolean {
  try {
    const at = Number(localStorage.getItem(key))
    const now = Date.now()
    return Number.isFinite(at) && at > 0 && at <= now && now - at < WEEK
  } catch { return false }
}

export function markSeen(key: string) {
  try { localStorage.setItem(key, String(Date.now())) } catch { /* sin almacenamiento */ }
}
