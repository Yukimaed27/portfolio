import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PROJECTS, safeUrl, type Project } from '../data/projects'
import { useCardFx } from '../hooks/useCardFx'
import { scrollToTop } from '../lib/scroll'
import ProjectWindow from './ProjectWindow'
import TechTag from './TechTag'
import RevealTitle from './RevealTitle'

type Text = { title: string; desc: string; role: string; points: string[] }

function Cover({ p, title }: { p: Project; title: string }) {
  const [failed, setFailed] = useState(false)
  return (
    <div className="project__cover" aria-hidden="true">
      {p.image && !failed
        ? <img src={`/projects/${p.id}.webp`} alt="" loading="lazy" onError={() => setFailed(true)} />
        : (
          <div className="project__gen">
            <svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" strokeWidth="0.6">
              <path d="M0 20H40V50H90M0 70H25V90H70M160 30H120V60H80M160 80H130" />
              <circle cx="40" cy="50" r="2" /><circle cx="90" cy="50" r="2" /><circle cx="120" cy="60" r="2" />
              <rect x="64" y="38" width="26" height="24" rx="2" />
            </svg>
            <span>{title.slice(0, 2).toUpperCase()}</span>
          </div>
        )}
    </div>
  )
}

export default function Projects() {
  const { t } = useTranslation()
  const items = t('projects.items', { returnObjects: true }) as unknown as Text[]
  const grid = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState<number | null>(null)
  useCardFx(grid, '.project', 'warp')

  return (
    <section id="projects" className="projects" aria-labelledby="projects-h">
      <RevealTitle id="projects-h" text={t('sections.projects')} />
      <p className="projects__lead">{t('projects.lead')}</p>
      <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
        <filter id="warp" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.011 0.02" numOctaves="2" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <ul ref={grid} className="projects__grid">
        {PROJECTS.map((p, i) => {
          const tx = items[i]
          if (!tx) return null
          const repo = safeUrl(p.repo), demo = safeUrl(p.demo)
          return (
            <li key={p.id} className="project">
              <Cover p={p} title={tx.title} />
              <div className="project__body">
                <p className="project__meta">{String(i + 1).padStart(2, '0')} · {tx.role}<em data-live={p.embed || p.self || p.external ? '1' : '0'}>{p.embed || p.self || p.external ? t('projects.live') : t('projects.soon')}</em></p>
                <h3>{tx.title}</h3>
                <p className="project__desc">{tx.desc}</p>
                {p.langs && (
                  <div className="project__langs">
                    <div className="project__bar" role="img" aria-label={p.langs.map(([n, v]) => `${n === 'other' ? t('skills.otherLang') : n} ${v}%`).join(', ')}>
                      {p.langs.map(([n, v], k) => <span key={n} style={{ flexGrow: v }} data-k={k} />)}
                    </div>
                    <ul aria-hidden="true">{p.langs.slice(0, 4).map(([n, v], k) => <li key={n} data-k={k}><i />{n === 'other' ? t('skills.otherLang') : n} <b>{v}%</b></li>)}</ul>
                  </div>
                )}
                {p.tech.length > 0 && <ul className="project__tech">{p.tech.map((x) => <TechTag key={x} name={x} />)}</ul>}
                {p.external && demo ? (
                  <a className="project__open" href={demo} target="_blank" rel="noopener noreferrer">{t('projects.openTab')}<span aria-hidden="true"> ↗</span></a>
                ) : <button type="button" className="project__open" onClick={() => (p.self ? scrollToTop() : setOpen(i))}>{p.self ? t('projects.top') : p.embed ? t('projects.run') : t('projects.details')}<span aria-hidden="true">{p.self ? ' ↑' : ' →'}</span></button>}
                {(repo || (demo && !p.external)) && (
                  <p className="project__links">
                    {repo && <a href={repo} target="_blank" rel="noopener noreferrer">{t('projects.code')}</a>}
                    {demo && !p.external && <a href={demo} target="_blank" rel="noopener noreferrer">{t('projects.demo')}</a>}
                  </p>
                )}
              </div>
            </li>
          )
        })}
      </ul>
      <ProjectWindow project={open === null ? null : PROJECTS[open]} text={open === null ? undefined : items[open]} onClose={() => setOpen(null)} />
    </section>
  )
}
