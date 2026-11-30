import { scrollToSection, scrollToTop } from '../lib/scroll'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { LANGS, LANG_NAMES, type Lang } from '../i18n'
import { useMotion, useTheme } from '../hooks/usePrefs'
import { FLAGS, IconMoon, IconMotionOff, IconMotionOn, IconSun } from './icons'

function LangMenu({ lang, onChange, label }: { lang: Lang; onChange: (l: Lang) => void; label: string }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const Current = FLAGS[lang]

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    addEventListener('pointerdown', onDown)
    addEventListener('keydown', onKey)
    return () => { removeEventListener('pointerdown', onDown); removeEventListener('keydown', onKey) }
  }, [open])

  return (
    <div className="lang" ref={ref}>
      <button className="ctl" aria-haspopup="listbox" aria-expanded={open} aria-label={`${label}: ${LANG_NAMES[lang]}`}
        title={label} onClick={() => setOpen((v) => !v)}>
        <Current />
      </button>
      <ul className="lang__list" role="listbox" aria-label={label} data-open={open} inert={!open}>
        {LANGS.map((l) => {
          const F = FLAGS[l]
          return (
            <li key={l} role="option" aria-selected={l === lang}>
              <button lang={l} onClick={() => { onChange(l); setOpen(false) }}>
                <F /><span>{LANG_NAMES[l]}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export const SECTIONS = ['home', 'daily', 'experience', 'skills', 'projects', 'contact'] as const

export default function SideNav() {
  const { t, i18n } = useTranslation()
  const { theme, toggle: toggleTheme } = useTheme()
  const { on, toggle: toggleMotion } = useMotion()
  const [active, setActive] = useState<string>('home')
  const [open, setOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-50% 0px -50% 0px' },
    )
    SECTIONS.forEach((id) => { const el = document.getElementById(id); if (el) obs.observe(el) })
    return () => obs.disconnect()
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); toggleRef.current?.focus() }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [open])

  const lang = i18n.resolvedLanguage
  const close = () => setOpen(false)

  return (
    <>
      <div className="rail">
        <a className="rail__brand" href="#home" aria-label={t('nav.top')} title={t('nav.top')} onClick={(e) => { e.preventDefault(); close(); scrollToTop() }}><img className="b-night" src="/brand/emblem.png" alt="" width="320" height="294" /><img className="b-day" src="/brand/emblem-day.png" alt="" width="320" height="313" /></a>
        <button ref={toggleRef} className="burger" aria-expanded={open} aria-controls="menu-panel"
          aria-label={open ? t('nav.close') : t('nav.open')} onClick={() => setOpen((v) => !v)}>
          <span /><span /><span />
        </button>
        <div className="controls">
          <LangMenu lang={(lang as Lang) ?? 'en'} onChange={(l) => i18n.changeLanguage(l)} label={t('controls.language')} />
          <button className="ctl" aria-pressed={on} onClick={toggleMotion}
            aria-label={on ? t('controls.animationsOn') : t('controls.animationsOff')} title={t('controls.animations')}>
            {on ? <IconMotionOn /> : <IconMotionOff />}
          </button>
          <button className="ctl" onClick={toggleTheme}
            aria-label={theme === 'dark' ? t('controls.themeToLight') : t('controls.themeToDark')} title={t('controls.theme')}>
            {theme === 'dark' ? <IconMoon /> : <IconSun />}
          </button>
        </div>
      </div>

      <div className="scrim" data-open={open} onClick={close} aria-hidden="true" />
      <nav id="menu-panel" className="panel" data-open={open} aria-label={t('nav.label')} inert={!open}>
        <ol>
          {SECTIONS.map((id, i) => (
            <li key={id} style={{ '--i': i } as React.CSSProperties}>
              <a href={`#${id}`} aria-current={active === id} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); close(); scrollToSection(id) }}>
                <span className="panel__n">{String(i + 1).padStart(2, '0')}</span>
                <span className="panel__label">{t(`nav.${id}`)}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </>
  )
}
