import { safeUrl } from './projects'

/**
 * Sección "Del día": una curiosidad corta (lenguajes, bases de datos, historia de la computación) que cambia cada día.
 * Los textos (título y cuerpo) viven en i18n: `daily.items[i]` en el MISMO orden que este arreglo.
 * El orden de aparición es una permutación pseudoaleatoria FIJA de la lista (ver `entryOfDay`): sin repetir hasta agotarla, igual para todos los visitantes ese día.
 * Para añadir una: agregarla aquí (al final) y su texto en es/en/de.
 * - `code`: fragmento opcional (sin comentarios traducibles). `link`: documentación o fuente https.
 */
export type DailyCat = 'language' | 'database' | 'history'
export type DailyEntry = { id: string; cat: DailyCat; code?: string; lang?: string; link: string }

export const DAILY: DailyEntry[] = [
  { id: 'js-typeof-null', cat: 'language', lang: 'js', code: 'typeof null // \'object\'', link: 'https://developer.mozilla.org/docs/Web/JavaScript/Reference/Operators/typeof' },
  { id: 'js-floats', cat: 'language', lang: 'js', code: 'console.log(0.1 + 0.2)\n// 0.30000000000000004', link: 'https://0.30000000000000004.com/' },
  { id: 'js-ten-days', cat: 'language', link: 'https://en.wikipedia.org/wiki/JavaScript' },
  { id: 'python-name', cat: 'language', link: 'https://docs.python.org/3/faq/general.html#why-is-it-called-python' },
  { id: 'python-zen', cat: 'language', lang: 'py', code: 'import this', link: 'https://peps.python.org/pep-0020/' },
  { id: 'java-oak', cat: 'language', link: 'https://en.wikipedia.org/wiki/Java_%28programming_language%29' },
  { id: 'c-hello-world', cat: 'language', lang: 'c', code: '#include <stdio.h>\n\nint main(void) {\n  puts("Hello, World!");\n}', link: 'https://en.wikipedia.org/wiki/%22Hello%2C_World%21%22_program' },
  { id: 'cpp-name', cat: 'language', lang: 'cpp', code: 'int c = 0;\nc++;', link: 'https://en.wikipedia.org/wiki/C%2B%2B' },
  { id: 'csharp-sharp', cat: 'language', link: 'https://en.wikipedia.org/wiki/C_Sharp_%28programming_language%29' },
  { id: 'php-name', cat: 'language', link: 'https://www.php.net/manual/en/history.php.php' },
  { id: 'sql-sequel', cat: 'database', link: 'https://en.wikipedia.org/wiki/SQL' },
  { id: 'sql-null', cat: 'database', lang: 'sql', code: 'SELECT NULL = NULL;   -- NULL\nSELECT NULL IS NULL;  -- true', link: 'https://www.postgresql.org/docs/current/functions-comparison.html' },
  { id: 'codd-relational', cat: 'database', link: 'https://en.wikipedia.org/wiki/Relational_model' },
  { id: 'postgres-name', cat: 'database', link: 'https://www.postgresql.org/docs/current/history.html' },
  { id: 'sqlite-everywhere', cat: 'database', link: 'https://www.sqlite.org/mostdeployed.html' },
  { id: 'redis-name', cat: 'database', link: 'https://en.wikipedia.org/wiki/Redis' },
  { id: 'btree-name', cat: 'database', link: 'https://en.wikipedia.org/wiki/B-tree' },
  { id: 'acid-name', cat: 'database', link: 'https://en.wikipedia.org/wiki/ACID' },
  { id: 'git-linus', cat: 'history', link: 'https://en.wikipedia.org/wiki/Git' },
  { id: 'first-bug', cat: 'history', link: 'https://en.wikipedia.org/wiki/Software_bug' },
  { id: 'epoch-2038', cat: 'history', link: 'https://en.wikipedia.org/wiki/Year_2038_problem' },
  { id: 'conway', cat: 'history', link: 'https://en.wikipedia.org/wiki/Conway%27s_law' },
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
