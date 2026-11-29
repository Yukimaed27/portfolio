import { useEffect, useState, useSyncExternalStore } from 'react'

type Theme = 'dark' | 'light'

function read(key: string): string | null {
  try { return localStorage.getItem(key) } catch { return null }
}
function write(key: string, value: string) {
  try { localStorage.setItem(key, value) } catch { /* sin almacenamiento */ }
}

function readTheme(): Theme {
  const saved = read('theme')
  if (saved === 'dark' || saved === 'light') return saved
  return matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}
function readMotion(): boolean {
  const saved = read('motion')
  if (saved) return saved === 'on'
  return !matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Aplica tema y animaciones antes del primer pintado (evita parpadeos). */
export function initPrefs() {
  document.documentElement.dataset.theme = readTheme()
  document.documentElement.dataset.motion = readMotion() ? 'on' : 'off'
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(readTheme)
  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  return {
    theme,
    toggle: () => setTheme((t) => { const n = t === 'dark' ? 'light' : 'dark'; write('theme', n); return n }),
  }
}

export function useMotion() {
  const [on, setOn] = useState<boolean>(readMotion)
  useEffect(() => { document.documentElement.dataset.motion = on ? 'on' : 'off' }, [on])
  return { on, toggle: () => setOn((v) => { write('motion', v ? 'off' : 'on'); return !v }) }
}

function subscribe(cb: () => void) {
  const mo = new MutationObserver(cb)
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] })
  return () => mo.disconnect()
}
/** Lee el interruptor de animaciones desde cualquier componente. */
export function useMotionOn() {
  return useSyncExternalStore(subscribe, () => document.documentElement.dataset.motion !== 'off', () => true)
}
