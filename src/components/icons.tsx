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

export const FlagES = () => flag(
  <>
    <rect width="20" height="14" fill="#fff" />
    <rect width="6.67" height="14" fill="#d91023" />
    <rect x="13.33" width="6.67" height="14" fill="#d91023" />
    {/* escudo simplificado */}
    <circle cx="10" cy="7" r="2.6" fill="#f3d7a0" stroke="#8b6a2c" strokeWidth=".35" />
    <path d="M8.1 5.6h3.8v1.5H8.1z" fill="#d91023" />
    <path d="M8.1 7.1h1.9v1.6a1.9 1.9 0 0 1-1.9-1.6z" fill="#2d7bd0" />
    <path d="M10 7.1h1.9a1.9 1.9 0 0 1-1.9 1.6z" fill="#fff" />
    <path d="M8.2 9.7c.9.6 2.7.6 3.6 0" stroke="#2f8f3a" strokeWidth=".6" fill="none" strokeLinecap="round" />
  </>,
)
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

const brand = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': true } as const
export const IconLinkedin = () => <svg {...brand}><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" /></svg>
export const IconGithub = ({ d }: { d: string }) => <svg {...brand}><path d={d} /></svg>
export const IconMail = () => <svg {...brand} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="m3.5 7 8.5 6 8.5-6" /></svg>
export const IconDownload = () => <svg {...brand} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14" /></svg>
