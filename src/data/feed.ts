import { safeUrl } from './projects'

export type FeedSource = 'hn' | 'devto' | 'github'
export type FeedItem = { id: string; source: FeedSource; title: string; summary: string; url: string; meta: string }
export type Feed = { updated: string; items: FeedItem[] }

const SOURCES: FeedSource[] = ['hn', 'devto', 'github']
export const SOURCE_NAME: Record<FeedSource, string> = { hn: 'Hacker News', devto: 'DEV.to', github: 'GitHub' }

const str = (v: unknown, n: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n) : '')

/** El archivo viene de internet: se valida todo (tipos, longitudes, fuentes conocidas, URLs https) antes de mostrarlo. Devuelve null si no es utilizable o está viejo (>10 días). */
export function parseFeed(input: unknown, now = Date.now()): Feed | null {
  if (!input || typeof input !== 'object') return null
  const { updated, items } = input as { updated?: unknown; items?: unknown }
  if (typeof updated !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(updated)) return null
  const age = (now - Date.parse(updated)) / 86400000
  if (!Number.isFinite(age) || age > 10 || age < -2) return null
  if (!Array.isArray(items)) return null
  const out: FeedItem[] = []
  for (const raw of items.slice(0, 40)) {
    if (!raw || typeof raw !== 'object') continue
    const r = raw as Record<string, unknown>
    const url = safeUrl(typeof r.url === 'string' ? r.url : undefined)
    const title = str(r.title, 140)
    if (!url || !title || !SOURCES.includes(r.source as FeedSource)) continue
    out.push({ id: str(r.id, 80), source: r.source as FeedSource, title, summary: str(r.summary, 220), url, meta: str(r.meta, 100) })
  }
  return out.length >= 3 ? { updated, items: out } : null
}
