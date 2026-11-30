/**
 * Proyectos de la sección "Proyectos".
 * Los textos (título, descripción, rol) viven en i18n: `projects.items[i]` en el MISMO orden que este arreglo.
 * Cada tarjeta abre una subventana:
 *  - con `embed` (URL https desplegada) → ejecuta la página web dentro de la ventana (iframe con sandbox);
 *  - sin `embed` → muestra el estado "próximamente" hasta que el proyecto esté en línea.
 * IMPORTANTE: cada origen de `embed` debe estar en `frame-src` del CSP (`vercel.json` y `public/_headers`).
 * - `repo` / `demo`: solo URLs https (se validan); omitir si no hay.
 * - `image`: true si existe `public/projects/<id>.webp` (16:10 recomendado); si no, se dibuja una portada generada.
 */
export type Project = { id: string; tech: string[]; embed?: string; repo?: string; demo?: string; image?: boolean }

export const PROJECTS: Project[] = [
  { id: 'yurstore', tech: ['Next.js', 'React', 'Vercel'], embed: 'https://yurstore.vercel.app', demo: 'https://yurstore.vercel.app' },
  { id: 'vokal', tech: [] },
  { id: 'portfolio', tech: ['React', 'TypeScript', 'Vite', 'Three.js'], repo: 'https://github.com/Yukimaed27/portfolio' },
]

/** Solo se aceptan enlaces https. */
export const safeUrl = (u?: string) => (u && /^https:\/\/[\w.-]+(\/[\w\-./?%&=#+~:@]*)?$/.test(u) ? u : undefined)
