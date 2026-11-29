/**
 * Proyectos mostrados en la sección "Proyectos".
 * Los textos (título, descripción, rol) viven en i18n: `projects.items[i]` en el MISMO orden que este arreglo.
 * Para añadir uno: agregar aquí la entrada y su texto en es/en/de.
 * - `repo` / `demo`: solo URLs https (se validan); omitir si no hay.
 * - `image`: true si existe `public/projects/<id>.webp` (16:10 recomendado); si no, se dibuja una portada generada.
 * - `example`: true marca la tarjeta como ejemplo (quitar al poner datos reales).
 */
export type Project = { id: string; tech: string[]; repo?: string; demo?: string; image?: boolean; example?: boolean }

export const PROJECTS: Project[] = [
  { id: 'automatizacion-ia', tech: ['Python', 'REST API', 'Git'] },
  { id: 'juego-csharp', tech: ['C#', 'Unity'], example: true },
  { id: 'api-spring', tech: ['Java', 'Spring Boot', 'PostgreSQL', 'Docker'], repo: 'https://github.com/Yukimaed27', example: true },
]

/** Solo se aceptan enlaces https. */
export const safeUrl = (u?: string) => (u && /^https:\/\/[\w.-]+(\/[\w\-./?%&=#+~:@]*)?$/.test(u) ? u : undefined)
