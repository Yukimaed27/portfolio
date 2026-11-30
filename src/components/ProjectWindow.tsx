import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { safeUrl, type Project } from '../data/projects'
import TechTag from './TechTag'

type Text = { title: string; desc: string; role: string; points: string[] }

/** Subventana tipo terminal/navegador: ejecuta el proyecto desplegado o muestra su estado "próximamente". */
export default function ProjectWindow({ project, text, onClose }: { project: Project | null; text?: Text; onClose: () => void }) {
  const { t } = useTranslation()
  const ref = useRef<HTMLDialogElement>(null)
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop')
  const [loaded, setLoaded] = useState(false)
  const [slow, setSlow] = useState(false)
  const embed = safeUrl(project?.embed)
  const id = project?.id

  useEffect(() => {
    const dlg = ref.current
    if (!dlg) return
    if (project && !dlg.open) { setLoaded(false); setSlow(false); setDevice('desktop'); dlg.showModal() }
    if (!project && dlg.open) dlg.close()
  }, [project])

  // Si el iframe tarda, se sugiere abrirlo en una pestaña nueva.
  useEffect(() => {
    if (!embed || loaded || !id) return
    const timer = window.setTimeout(() => setSlow(true), 12000)
    return () => clearTimeout(timer)
  }, [embed, loaded, id])

  const host = embed ? new URL(embed).host : ''
  return (
    <dialog ref={ref} className="pwin" data-lenis-prevent onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) onClose() }} aria-label={text?.title}>
      {project && text && (
        <div className="pwin__frame">
          <header className="pwin__bar">
            <span className="pwin__dots" aria-hidden="true"><i /><i /><i /></span>
            <span className="pwin__url" title={embed ?? ''}>
              <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.5" /><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" /></svg>
              {embed ? host : `${project.id}.local · ${t('projects.window.offline')}`}
            </span>
            <span className="pwin__ctl">
              {embed && (
                <button type="button" className="pwin__device" aria-pressed={device === 'mobile'} onClick={() => setDevice((d) => (d === 'desktop' ? 'mobile' : 'desktop'))} title={t('projects.window.device')}>
                  {device === 'desktop' ? t('projects.window.mobile') : t('projects.window.desktop')}
                </button>
              )}
              {embed && <a href={embed} target="_blank" rel="noopener noreferrer" title={t('projects.window.newTab')} aria-label={t('projects.window.newTab')}>↗</a>}
              <button type="button" onClick={onClose} aria-label={t('skills.close')} title={`${t('skills.close')} · Esc`}>×</button>
            </span>
          </header>
          <div className={`pwin__body${device === 'mobile' ? ' is-mobile' : ''}`}>
            {embed ? (
              <>
                {!loaded && (
                  <p className="pwin__loading" role="status">
                    <span>$ curl {host}</span>
                    <span>{slow ? t('projects.window.slow') : t('projects.window.loading')}<i className="caret" /></span>
                  </p>
                )}
                <iframe
                  key={project.id}
                  className="pwin__iframe"
                  src={embed}
                  title={text.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
                  allow="fullscreen"
                  onLoad={() => setLoaded(true)}
                />
              </>
            ) : (
              <div className="pwin__soon">
                <p className="pwin__prompt"><span>$</span> deploy --status {project.id}</p>
                <p className="pwin__state"><i aria-hidden="true" />{t('projects.window.pending')}</p>
                <h3>{text.title}</h3>
                <p className="pwin__desc">{text.desc}</p>
                {project.tech.length > 0 && <ul className="pwin__tech">{project.tech.map((x) => <TechTag key={x} name={x} />)}</ul>}
                {text.points.length > 0 && <ul className="pwin__points">{text.points.map((x) => <li key={x}>{x}</li>)}</ul>}
                <p className="pwin__hint">{t('projects.window.soonHint')}</p>
                {safeUrl(project.repo) && <a className="btn" href={safeUrl(project.repo)} target="_blank" rel="noopener noreferrer"><span>{t('projects.code')}</span></a>}
              </div>
            )}
          </div>
        </div>
      )}
    </dialog>
  )
}
