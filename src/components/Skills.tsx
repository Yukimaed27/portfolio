import { useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CERT_IDS, TECH, type TechItem } from '../data/tech'
import { useRepos, type Repo } from '../hooks/useRepos'
import { LINKS, PINNED_REPOS } from '../config'
import RevealTitle from './RevealTitle'

type Cert = { id: string; title: string; issuer: string; date: string; hours: string; desc: string }

function Chip({ item }: { item: TechItem }) {
  const { t } = useTranslation()
  const name = item.label ? t(`skills.labels.${item.label}`) : item.name
  const note = item.note ? ` ${t(`skills.labels.${item.note}`)}` : ''
  return (
    <li className="chip">
      {item.icon
        ? <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d={item.icon.path} /></svg>
        : <span className="chip__mono" aria-hidden="true">{item.mono}</span>}
      <span>{name}{note}</span>
    </li>
  )
}

function CertViewer({ cert, onClose }: { cert: Cert | null; onClose: () => void }) {
  const { t } = useTranslation()
  const ref = useRef<HTMLDialogElement>(null)
  const [failed, setFailed] = useState<string | null>(null)
  const dlg = ref.current
  if (dlg) {
    if (cert && !dlg.open) dlg.showModal()
    if (!cert && dlg.open) dlg.close()
  }
  return (
    <dialog ref={ref} className="viewer" onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) onClose() }} aria-label={cert?.title}>
      {cert && (
        <div className="viewer__inner">
          <button className="viewer__close" onClick={onClose} aria-label={t('skills.close')}>×</button>
          {failed === cert.id
            ? <p className="viewer__missing">{t('skills.pending')}</p>
            : <img src={`/certs/${cert.id}.webp`} alt={cert.title} onError={() => setFailed(cert.id)} />}
          <p className="viewer__cap">{cert.title} · {cert.issuer}</p>
        </div>
      )}
    </dialog>
  )
}

function Repos() {
  const { t } = useTranslation()
  const state = useRepos()
  const groups = useMemo(() => {
    if (state.status !== 'ok') return []
    const m = new Map<string, Repo[]>()
    state.repos.filter((r) => !PINNED_REPOS.length || PINNED_REPOS.includes(r.name)).forEach((r) => { const k = r.language ?? t('skills.otherLang'); m.set(k, [...(m.get(k) ?? []), r]) })
    return [...m.entries()].sort((a, b) => b[1].length - a[1].length)
  }, [state, t])

  if (state.status === 'loading') return <p className="skills__note">{t('skills.reposLoading')}</p>
  if (state.status === 'error') return <p className="skills__note">{t('skills.reposError')} <a href={LINKS.github} target="_blank" rel="noopener noreferrer">GitHub</a></p>
  if (!groups.length) return <p className="skills__note">{t('skills.reposEmpty')}</p>
  return (
    <div className="repos">
      {groups.map(([lang, list]) => (
        <div className="repos__group" key={lang}>
          <h4 className="skills__group">{lang}</h4>
          <ul>
            {list.map((r) => (
              <li key={r.id}>
                <a href={r.html_url} target="_blank" rel="noopener noreferrer">{r.name}</a>
                <span>{r.description ?? t('skills.noDescription')}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

export default function Skills() {
  const { t } = useTranslation()
  const certs = t('skills.certs', { returnObjects: true }) as unknown as Omit<Cert, 'id'>[]
  const [open, setOpen] = useState<Cert | null>(null)

  return (
    <section id="skills" className="skills" aria-labelledby="skills-h">
      <RevealTitle id="skills-h" text={t('sections.skills')} />

      <div className="skills__block">
        <h3 className="skills__sub">{t('skills.tech_title')}</h3>
        {TECH.map((g) => (
          <div className="tech" key={g.id}>
            <h4 className="skills__group">{t(`skills.groups.${g.id}`)}</h4>
            <ul className="chips">{g.items.map((it, i) => <Chip key={i} item={it} />)}</ul>
          </div>
        ))}
      </div>

      <div className="skills__block">
        <h3 className="skills__sub">{t('skills.certs_title')}</h3>
        <ul className="certs">
          {certs.map((c, i) => {
            const cert = { ...c, id: CERT_IDS[i] }
            return (
              <li key={cert.id}>
                <button className="cert" onClick={() => setOpen(cert)}>
                  <span className="cert__meta">{cert.date}{cert.hours ? ` · ${cert.hours}` : ''}</span>
                  <span className="cert__title">{cert.title}</span>
                  <span className="cert__issuer">{cert.issuer}</span>
                  <span className="cert__desc">{cert.desc}</span>
                  <span className="cert__view">{t('skills.view')}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      <div className="skills__block">
        <h3 className="skills__sub">{t('skills.repos_title')}</h3>
        <Repos />
      </div>

      <CertViewer cert={open} onClose={() => setOpen(null)} />
    </section>
  )
}
