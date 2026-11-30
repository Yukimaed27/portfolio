import {
  siApachejmeter, siC, siCplusplus, siCss, siCucumber, siDocker, siExpress, siFigma, siGit, siGithub, siGo, siHtml5,
  siJavascript, siLinuxmint, siMariadb, siMysql, siNextdotjs, siNodedotjs, siOpenjdk, siPhp, siPostgresql, siPostman,
  siPnpm, siPrisma, siPython, siReact, siSelenium, siSpringboot, siSupabase, siThreedotjs, siTypescript, siUnity, siVite,
} from 'simple-icons'

export type Logo = { path?: string; hex: string; mono?: string }

/** Logos con su color de marca. `path` = icono SVG (simple-icons); `mono` = sigla de texto cuando no hay icono libre. */
export const LOGOS: Record<string, Logo> = {
  Java: { path: siOpenjdk.path, hex: 'ED8B00' },
  'C++': { path: siCplusplus.path, hex: siCplusplus.hex },
  'C#': { mono: 'C#', hex: '9B4F96' },
  C: { path: siC.path, hex: siC.hex },
  Python: { path: siPython.path, hex: siPython.hex },
  JavaScript: { path: siJavascript.path, hex: siJavascript.hex },
  PHP: { path: siPhp.path, hex: siPhp.hex },
  Go: { path: siGo.path, hex: siGo.hex },
  TypeScript: { path: siTypescript.path, hex: siTypescript.hex },
  HTML: { path: siHtml5.path, hex: siHtml5.hex },
  HTML5: { path: siHtml5.path, hex: siHtml5.hex },
  CSS: { path: siCss.path, hex: siCss.hex },
  CSS3: { path: siCss.path, hex: siCss.hex },
  'ES modules': { path: siJavascript.path, hex: siJavascript.hex },
  React: { path: siReact.path, hex: siReact.hex },
  'Next.js': { path: siNextdotjs.path, hex: siNextdotjs.hex },
  Vite: { path: siVite.path, hex: siVite.hex },
  'Three.js': { path: siThreedotjs.path, hex: siThreedotjs.hex },
  Figma: { path: siFigma.path, hex: siFigma.hex },
  'Node.js': { path: siNodedotjs.path, hex: siNodedotjs.hex },
  Express: { path: siExpress.path, hex: siExpress.hex },
  'Spring Boot': { path: siSpringboot.path, hex: siSpringboot.hex },
  'RESTful APIs': { mono: 'API', hex: '4D8DFF' },
  Postman: { path: siPostman.path, hex: siPostman.hex },
  Prisma: { path: siPrisma.path, hex: '5A67D8' },
  Supabase: { path: siSupabase.path, hex: siSupabase.hex },
  pnpm: { path: siPnpm.path, hex: siPnpm.hex },
  MySQL: { path: siMysql.path, hex: siMysql.hex },
  PostgreSQL: { path: siPostgresql.path, hex: siPostgresql.hex },
  PLpgSQL: { path: siPostgresql.path, hex: siPostgresql.hex },
  'SQL Server': { mono: 'SQL', hex: 'CC2927' },
  MariaDB: { path: siMariadb.path, hex: '1F7A99' },
  Git: { path: siGit.path, hex: siGit.hex },
  GitHub: { path: siGithub.path, hex: siGithub.hex },
  Docker: { path: siDocker.path, hex: siDocker.hex },
  'Linux (Linux Mint)': { path: siLinuxmint.path, hex: siLinuxmint.hex },
  JMeter: { path: siApachejmeter.path, hex: siApachejmeter.hex },
  Selenium: { path: siSelenium.path, hex: siSelenium.hex },
  Gherkin: { path: siCucumber.path, hex: siCucumber.hex },
  Unity: { path: siUnity.path, hex: siUnity.hex },
}

/** Luminancia relativa 0–1 de un color hex (sin #). */
function lum(hex: string) {
  const c = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}

/** 'dark' = demasiado oscuro para el modo noche; 'light' = demasiado claro para el modo día; el CSS cambia a color de texto en esos casos. */
export const toneOf = (hex: string): 'dark' | 'light' | 'ok' => (lum(hex) < 0.045 ? 'dark' : lum(hex) > 0.4 ? 'light' : 'ok')
