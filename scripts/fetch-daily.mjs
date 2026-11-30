// Genera public/daily-feed.json con noticias de programación: mezcla de Hacker News, DEV.to y releases de GitHub.
// Sin dependencias (solo Node 22+). Se ejecuta a diario con .github/workflows/daily-feed.yml, o a mano: `node scripts/fetch-daily.mjs`.
// El contenido externo NO es de confianza: aquí se limpia (texto plano, longitudes, solo URLs https) y el navegador lo vuelve a validar.
import { writeFile } from 'node:fs/promises'

const OUT = new URL('../public/daily-feed.json', import.meta.url)
const UA = { 'User-Agent': 'portfolio-daily-feed', Accept: 'application/json' }
const TOKEN = process.env.GITHUB_TOKEN

const clean = (s, n) => String(s ?? '').replace(/<[^>]*>/g, ' ').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n)
const https = (u) => { try { const x = new URL(u); return x.protocol === 'https:' && /^[\w.-]+$/.test(x.hostname) ? x.href.slice(0, 500) : null } catch { return null } }
const get = async (url, headers = {}) => {
  const r = await fetch(url, { headers: { ...UA, ...headers }, signal: AbortSignal.timeout(15000) })
  if (!r.ok) throw new Error(`${r.status} ${url}`)
  return r.json()
}
const safe = async (name, fn) => { try { return await fn() } catch (e) { console.warn(`[${name}] omitido: ${e.message}`); return [] } }

const hn = () => safe('hn', async () => {
  const ids = (await get('https://hacker-news.firebaseio.com/v0/topstories.json')).slice(0, 40)
  const items = await Promise.all(ids.map((id) => get(`https://hacker-news.firebaseio.com/v0/item/${id}.json`).catch(() => null)))
  return items.filter((i) => i && i.type === 'story' && https(i.url) && i.score >= 150)
    .slice(0, 8).map((i) => ({ id: `hn-${i.id}`, source: 'hn', title: clean(i.title, 140), summary: '', url: https(i.url), meta: `${i.score} points · ${i.descendants ?? 0} comments` }))
})

const devto = () => safe('devto', async () => {
  const list = await get('https://dev.to/api/articles?top=3&per_page=12')
  return list.filter((a) => https(a.url) && a.title).slice(0, 8).map((a) => ({ id: `devto-${a.id}`, source: 'devto', title: clean(a.title, 140), summary: clean(a.description, 220), url: https(a.url), meta: clean(`${a.user?.name ?? ''} · ${(a.tag_list ?? []).slice(0, 3).join(', ')}`, 90) }))
})

const REPOS = ['microsoft/TypeScript', 'facebook/react', 'nodejs/node', 'vitejs/vite', 'python/cpython', 'pnpm/pnpm', 'docker/cli', 'spring-projects/spring-boot', 'vercel/next.js', 'denoland/deno']
const releases = () => safe('github', async () => {
  const h = TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}
  const out = []
  for (const repo of REPOS) {
    try {
      const r = await get(`https://api.github.com/repos/${repo}/releases/latest`, h)
      const days = (Date.now() - Date.parse(r.published_at)) / 86400000
      if (days <= 21 && https(r.html_url)) out.push({ id: `gh-${repo}-${r.tag_name}`, source: 'github', title: clean(`${repo.split('/')[1]} ${r.tag_name}`, 100), summary: clean(r.name && r.name !== r.tag_name ? r.name : '', 140), url: https(r.html_url), meta: clean(repo, 60) })
    } catch { /* repo sin releases o límite de API */ }
  }
  return out
})

const [a, b, c] = await Promise.all([hn(), devto(), releases()])
// Mezcla intercalada: HN, DEV.to, GitHub, HN, …
const mixed = []
for (let i = 0; i < Math.max(a.length, b.length, c.length); i++) for (const src of [a, b, c]) if (src[i]) mixed.push(src[i])
const seen = new Set()
const items = mixed.filter((i) => (seen.has(i.url) ? false : seen.add(i.url))).slice(0, 24)
if (items.length < 3) { console.error('Muy pocas noticias: no se sobrescribe el archivo actual.'); process.exit(0) }
await writeFile(OUT, JSON.stringify({ updated: new Date().toISOString().slice(0, 10), items }, null, 2) + '\n')
console.log(`daily-feed.json: ${items.length} noticias (HN ${a.length}, DEV.to ${b.length}, GitHub ${c.length})`)
