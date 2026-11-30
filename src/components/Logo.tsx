import type { CSSProperties } from 'react'
import { LOGOS, toneOf, type Logo as LogoData } from '../data/icons'

/** Logo de tecnología a color. `data-tone` permite al CSS ajustar los colores que no se leen en el tema actual. */
export default function Logo({ name, data, size = 16 }: { name?: string; data?: LogoData; size?: number }) {
  const logo = data ?? (name ? LOGOS[name] : undefined)
  if (!logo) return null
  const style = { '--brand': `#${logo.hex}` } as CSSProperties
  if (logo.path) return <svg className="logo" data-tone={toneOf(logo.hex)} style={style} viewBox="0 0 24 24" width={size} height={size} aria-hidden="true"><path fill="currentColor" d={logo.path} /></svg>
  return <span className="logo logo--mono" data-tone={toneOf(logo.hex)} style={style} aria-hidden="true">{logo.mono}</span>
}
