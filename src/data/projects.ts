/**
 * Proyectos de la sección "Proyectos".
 * Los textos (título, descripción, rol) viven en i18n: `projects.items[i]` en el MISMO orden que este arreglo.
 * Cada tarjeta abre una subventana:
 *  - con `embed` (URL https desplegada) → ejecuta la página web dentro de la ventana (iframe con sandbox);
 *  - sin `embed` → muestra el estado "próximamente" hasta que el proyecto esté en línea.
 * - `langs`: reparto de lenguajes del repo (como la barra de GitHub), [nombre, %]. El nombre 'other' se traduce.
 * - `self: true` (el propio portfolio): la tarjeta no abre subventana (sería un bucle), solo sube al inicio de la página.
 * IMPORTANTE: cada origen de `embed` debe estar en `frame-src` del CSP (`vercel.json` y `public/_headers`).
 * - `repo` / `demo`: solo URLs https (se validan); omitir si no hay.
 * - `image`: true si existe `public/projects/<id>.webp` (16:10 recomendado); si no, se dibuja una portada generada.
 */
export type Project = { id: string; tech: string[]; langs?: [string, number][]; self?: boolean; embed?: string; repo?: string; demo?: string; image?: boolean }

export const PROJECTS: Project[] = [
  { id: 'yurstore', tech: ['Next.js', 'TypeScript', 'Express', 'Prisma', 'Supabase', 'pnpm'], langs: [['HTML', 50.2], ['TypeScript', 37.3], ['CSS', 9.5], ['JavaScript', 2.6], ['other', 0.4]], embed: 'https://yurstore.vercel.app', demo: 'https://yurstore.vercel.app' },
  { id: 'vokal', tech: ['JavaScript', 'ES modules', 'HTML', 'CSS', 'Node.js'] },
  { id: 'portfolio', self: true, tech: ['React', 'TypeScript', 'Vite', 'Three.js'], repo: 'https://github.com/Yukimaed27/portfolio' },
]

/** Solo se aceptan enlaces https. */
export const safeUrl = (u?: string) => (u && /^https:\/\/[\w.-]+(\/[\w\-./?%&=#+~:@]*)?$/.test(u) ? u : undefined)
