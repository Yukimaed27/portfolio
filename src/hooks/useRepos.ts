import { useEffect, useState } from 'react'
import { GITHUB_USER } from '../config'

export type Repo = { id: number; name: string; html_url: string; description: string | null; language: string | null; pushed_at: string; fork: boolean }
type State = { status: 'loading' } | { status: 'error' } | { status: 'ok'; repos: Repo[] }

const KEY = 'ghRepos'
const URL_RE = /^https:\/\/github\.com\/[\w.-]{1,100}\/[\w.-]{1,100}$/

/** Nunca se confía en datos externos ni en la caché: solo pasan repos con forma válida y URL de github.com. */
export function sanitizeRepos(input: unknown): Repo[] {
  if (!Array.isArray(input)) return []
  const out: Repo[] = []
  for (const r of input.slice(0, 100) as Record<string, unknown>[]) {
    if (!r || typeof r !== 'object') continue
    const { id, name, html_url, description, language, pushed_at, fork } = r
    if (typeof id !== 'number' || typeof name !== 'string' || typeof html_url !== 'string' || !URL_RE.test(html_url) || fork === true) continue
    out.push({
      id, fork: false, html_url,
      name: name.slice(0, 100),
      description: typeof description === 'string' ? description.slice(0, 300) : null,
      language: typeof language === 'string' ? language.slice(0, 40) : null,
      pushed_at: typeof pushed_at === 'string' ? pushed_at.slice(0, 40) : '',
    })
  }
  return out
}
const TTL = 60 * 60 * 1000

/** Repositorios públicos desde la API de GitHub, con caché de una hora para no agotar el límite. */
export function useRepos(): State {
  const [state, setState] = useState<State>({ status: 'loading' })
  useEffect(() => {
    let cancelled = false
    try {
      const c = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as { at?: unknown; repos?: unknown } | null
      if (c && typeof c.at === 'number' && c.at <= Date.now() && Date.now() - c.at < TTL) {
        setState({ status: 'ok', repos: sanitizeRepos(c.repos) }); return
      }
    } catch { /* sin caché */ }
    fetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=pushed`, { headers: { Accept: 'application/vnd.github+json' } })
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<unknown> })
      .then((all) => {
        const repos = sanitizeRepos(all)
        try { sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), repos })) } catch { /* ok */ }
        if (!cancelled) setState({ status: 'ok', repos })
      })
      .catch(() => { if (!cancelled) setState({ status: 'error' }) })
    return () => { cancelled = true }
  }, [])
  return state
}
