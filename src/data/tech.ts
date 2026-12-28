import {
  siApachejmeter, siC, siCplusplus, siCss, siCucumber, siDocker, siExpress, siFigma, siGit, siGithub, siGo, siHtml5,
  siJavascript, siLinuxmint, siMariadb, siMysql, siNextdotjs, siNodedotjs, siOpenjdk, siPhp, siPostgresql, siPostman,
  siPython, siReact, siRust, siSelenium, siSpringboot, siTypescript,
} from 'simple-icons'
import type { SimpleIcon } from 'simple-icons'

/** Nombres propios de tecnologías: no se traducen. `label` apunta a una cadena i18n cuando sí hay que traducir. */
export type TechItem = { name?: string; label?: string; icon?: SimpleIcon; mono?: string; note?: string }
export type TechGroup = { id: string; items: TechItem[] }

export const TECH: TechGroup[] = [
  { id: 'languages', items: [
    { name: 'Java', icon: siOpenjdk }, { name: 'C++', icon: siCplusplus }, { name: 'C#', mono: 'C#' }, { name: 'C', icon: siC },
    { name: 'Python', icon: siPython }, { name: 'JavaScript', icon: siJavascript }, { name: 'TypeScript', icon: siTypescript }, { name: 'PHP', icon: siPhp },
    { name: 'Rust', icon: siRust, note: 'intermediate' }, { name: 'Go', icon: siGo, note: 'intermediate' },
  ] },
  { id: 'frontend', items: [
    { name: 'HTML5', icon: siHtml5 }, { name: 'CSS3', icon: siCss }, { name: 'JavaScript', icon: siJavascript },
    { name: 'React', icon: siReact }, { name: 'Next.js', icon: siNextdotjs }, { name: 'Figma', icon: siFigma },
  ] },
  { id: 'backend', items: [
    { name: 'Node.js', icon: siNodedotjs }, { name: 'Express', icon: siExpress }, { name: 'Spring Boot', icon: siSpringboot },
    { name: 'RESTful APIs', mono: 'API' }, { name: 'Postman', icon: siPostman },
  ] },
  { id: 'databases', items: [
    { name: 'MySQL', icon: siMysql }, { name: 'PostgreSQL', icon: siPostgresql }, { name: 'SQL Server', mono: 'SQL' },
    { name: 'MariaDB', icon: siMariadb },
  ] },
  { id: 'tools', items: [
    { name: 'Git', icon: siGit }, { name: 'GitHub', icon: siGithub }, { name: 'Docker', icon: siDocker },
    { name: 'Linux (Linux Mint)', icon: siLinuxmint },
  ] },
  { id: 'gamemobile', items: [
    { label: 'gamedev', mono: 'C#' }, { label: 'mobile', mono: '•' },
  ] },
  { id: 'testing', items: [
    { name: 'JMeter', icon: siApachejmeter }, { name: 'Selenium', icon: siSelenium }, { name: 'Gherkin', icon: siCucumber },
  ] },
]

export const CERT_IDS = ['sql-uni', 'python-312', 'icpna-intermedio', 'utp-top', 'claude-day', 'todocode-algoritmos'] as const

