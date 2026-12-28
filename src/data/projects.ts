/**
 * Proyectos de la sección "Proyectos".
 * Los textos (título, descripción, rol) viven en i18n: `projects.items[i]` en el MISMO orden que este arreglo.
 * Cada tarjeta abre una subventana:
 *  - con `embed` (URL https desplegada) → ejecuta la página web dentro de la ventana (iframe con sandbox);
 *  - sin `embed` → muestra el estado "próximamente" hasta que el proyecto esté en línea.
 * - `langs`: reparto de lenguajes del repo (como la barra de GitHub), [nombre, %]. El nombre 'other' se traduce.
 *   Yurstore: copiado de GitHub. Portfolio: API de GitHub (`/repos/Yukimaed27/portfolio/languages`, cambia con cada push). Vokal: calculado de sus archivos HTML/CSS/JS sin contar los módulos de datos de vocabulario (`src/vocabulary-*.js`, `content-index.js`, ≈4,2 MB), que desvirtuarían la barra.
 * - `external: true` (con `demo`): ya está en línea pero no admite iframe (su servidor lo prohíbe): la tarjeta abre `demo` en una pestaña nueva.
 * - `self: true` (el propio portfolio): la tarjeta no abre subventana (sería un bucle), solo sube al inicio de la página.
 * IMPORTANTE: cada origen de `embed` debe estar en `frame-src` del CSP (`vercel.json` y `public/_headers`).
 * - `repo` / `demo`: solo URLs https (se validan); omitir si no hay.
 * - `image`: true si existe `public/projects/<id>.webp` (16:10 recomendado); si no, se dibuja una portada generada.
 */
export type Project = { id: string; tech: string[]; langs?: [string, number][]; self?: boolean; embed?: string; external?: boolean; repo?: string; demo?: string; image?: boolean }

export const PROJECTS: Project[] = [
  { id: 'yurstore', image: true, tech: ['Next.js', 'TypeScript', 'Express', 'Prisma', 'Supabase', 'pnpm'], langs: [['HTML', 50.2], ['TypeScript', 37.3], ['CSS', 9.5], ['JavaScript', 2.6], ['other', 0.4]], embed: 'https://yurstore.vercel.app', demo: 'https://yurstore.vercel.app' },
  { id: 'vokal', image: true, langs: [['JavaScript', 90.2], ['CSS', 3.9], ['Python', 3.4], ['PLpgSQL', 1.8], ['HTML', 0.6]], tech: ['JavaScript', 'ES modules', 'HTML', 'CSS', 'Node.js'], demo: 'https://vokal.yolonewg.workers.dev', external: true },
  { id: 'portfolio', self: true, image: true, langs: [['TypeScript', 56.9], ['CSS', 25.4], ['JavaScript', 17.2], ['HTML', 0.5]], tech: ['React', 'TypeScript', 'Vite', 'Three.js'], repo: 'https://github.com/Yukimaed27/portfolio' },
]

/** Solo se aceptan enlaces https. */
export const safeUrl = (u?: string) => (u && /^https:\/\/[\w.-]+(\/[\w\-./?%&=#+~:@]*)?$/.test(u) ? u : undefined)
