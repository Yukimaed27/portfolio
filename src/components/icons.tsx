import type { ReactNode } from 'react'

const base = { width: 16, height: 16, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.25, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const

export const IconMotionOn = () => <svg {...base}><path d="M5 3.5v9l7-4.5z" /></svg>
export const IconMotionOff = () => <svg {...base}><path d="M5 3.5v9M11 3.5v9" /></svg>
export const IconMoon = () => <svg {...base}><path d="M13.5 9.5A5.5 5.5 0 0 1 6.5 2.5a5.5 5.5 0 1 0 7 7z" /></svg>
export const IconSun = () => (
  <svg {...base}>
    <circle cx="8" cy="8" r="2.75" />
    <path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1" />
  </svg>
)

const flag = (children: ReactNode) => (
  <svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true" style={{ display: 'block' }}>
    <defs><clipPath id="fc"><rect width="20" height="14" rx="1.5" /></clipPath></defs>
    <g clipPath="url(#fc)">{children}</g>
    <rect x=".5" y=".5" width="19" height="13" rx="1.5" fill="none" stroke="currentColor" strokeOpacity=".25" />
  </svg>
)

export const FlagES = () => flag(<><rect width="20" height="14" fill="#c60b1e" /><rect y="3.5" width="20" height="7" fill="#ffc400" /></>)
export const FlagDE = () => flag(<><rect width="20" height="4.67" fill="#111" /><rect y="4.67" width="20" height="4.67" fill="#dd0000" /><rect y="9.33" width="20" height="4.67" fill="#ffce00" /></>)
export const FlagEN = () => flag(
  <>
    <rect width="20" height="14" fill="#fff" />
    {[0, 2, 4, 6, 8, 10, 12].map((i) => <rect key={i} y={i * 2} width="20" height="2" fill="#b22234" />)}
    <rect width="9" height="8" fill="#3c3b6e" />
    {[[1.5, 1.4], [4.5, 1.4], [7.5, 1.4], [3, 3.2], [6, 3.2], [1.5, 5], [4.5, 5], [7.5, 5], [3, 6.6], [6, 6.6]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r=".45" fill="#fff" />)}
  </>,
)

export const FLAGS = { es: FlagES, en: FlagEN, de: FlagDE } as const
