import { safeUrl } from './projects'

/**
 * Sección "Del día": una entrada corta (truco, concepto, historia…) que cambia cada día.
 * Los textos (título y cuerpo) viven en i18n: `daily.items[i]` en el MISMO orden que este arreglo.
 * El orden de aparición es una permutación pseudoaleatoria FIJA de la lista (ver `entryOfDay`): sin repetir hasta agotarla, igual para todos los visitantes ese día.
 * Para añadir una: agregarla aquí (al final) y su texto en es/en/de.
 * - `code`: fragmento opcional (sin comentarios traducibles). `link`: documentación o fuente https.
 */
export type DailyCat = 'tip' | 'concept' | 'history' | 'security' | 'web' | 'tool'
export type DailyEntry = { id: string; cat: DailyCat; code?: string; lang?: string; link: string }

export const DAILY: DailyEntry[] = [
  { id: 'git-restore', cat: 'tip', lang: 'bash', code: 'git restore archivo.txt\ngit restore --staged archivo.txt', link: 'https://git-scm.com/docs/git-restore' },
  { id: 'binary-search', cat: 'concept', link: 'https://en.wikipedia.org/wiki/Binary_search_algorithm' },
  { id: 'first-bug', cat: 'history', link: 'https://en.wikipedia.org/wiki/Software_bug' },
  { id: 'sql-injection', cat: 'security', lang: 'js', code: "db.query('SELECT * FROM users WHERE id = $1', [id])", link: 'https://owasp.org/www-community/attacks/SQL_Injection' },
  { id: 'css-has', cat: 'web', lang: 'css', code: '.card:has(img) {\n  padding: 0;\n}', link: 'https://developer.mozilla.org/docs/Web/CSS/:has' },
  { id: 'structured-clone', cat: 'tip', lang: 'js', code: 'const copia = structuredClone(original)', link: 'https://developer.mozilla.org/docs/Web/API/Window/structuredClone' },
  { id: 'optional-chaining', cat: 'tip', lang: 'js', code: "const ciudad = user?.address?.city ?? 'N/D'", link: 'https://developer.mozilla.org/docs/Web/JavaScript/Reference/Operators/Optional_chaining' },
  { id: 'pnpm-store', cat: 'tool', link: 'https://pnpm.io/motivation' },
  { id: 'idempotent', cat: 'concept', link: 'https://developer.mozilla.org/docs/Glossary/Idempotent' },
  { id: 'epoch-2038', cat: 'history', link: 'https://en.wikipedia.org/wiki/Year_2038_problem' },
  { id: 'python-fstring', cat: 'tip', lang: 'py', code: 'x = 42\nprint(f"{x=}")', link: 'https://docs.python.org/3/reference/lexical_analysis.html#f-strings' },
  { id: 'docker-multistage', cat: 'tool', lang: 'dockerfile', code: 'FROM node:22 AS build\nRUN pnpm build\nFROM nginx:alpine\nCOPY --from=build /app/dist /usr/share/nginx/html', link: 'https://docs.docker.com/build/building/multi-stage/' },
  { id: 'wcag-contrast', cat: 'web', link: 'https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html' },
  { id: 'sql-explain', cat: 'tip', lang: 'sql', code: 'EXPLAIN ANALYZE\nSELECT * FROM pedidos WHERE cliente_id = 7;', link: 'https://www.postgresql.org/docs/current/using-explain.html' },
  { id: 'conway', cat: 'history', link: 'https://en.wikipedia.org/wiki/Conway%27s_law' },
  { id: 'ts-satisfies', cat: 'tip', lang: 'ts', code: "const colores = {\n  rojo: [255, 0, 0],\n  verde: '#0f0',\n} satisfies Record<string, string | number[]>", link: 'https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html' },
  { id: 'ctrl-r', cat: 'tool', link: 'https://www.gnu.org/software/bash/manual/html_node/Searching.html' },
  { id: 'lazy-images', cat: 'web', lang: 'html', code: '<img src="foto.webp" alt="" loading="lazy">', link: 'https://developer.mozilla.org/docs/Web/HTML/Element/img#loading' },
]

/** Orden fijo pseudoaleatorio (mulberry32 con semilla constante): cada día toca una entrada distinta y se recorren todas antes de repetir. */
const ORDER = (() => {
  let s = 0x59756b61
  const rnd = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const a = DAILY.map((_, i) => i)
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
})()

/** Número de día (calendario local) para elegir la entrada. */
export const dayNumber = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000)

/** Índice en DAILY de la entrada del día `n` (+ `shift` para "ver otro"). */
export const entryOfDay = (n: number, shift = 0) => ORDER[(((n + shift) % ORDER.length) + ORDER.length) % ORDER.length]

export const dailyLink = (i: number) => safeUrl(DAILY[i].link)
