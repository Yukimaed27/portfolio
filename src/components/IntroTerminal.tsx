import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMotionOn } from '../hooks/usePrefs'
import type { TermLine } from '../i18n/es'

type Kind = 'sys' | 'boot' | 'cmd' | 'out'
type L = { k: Kind; t: string }
const SPEED: Record<Kind, number> = { sys: 7, boot: 9, cmd: 46, out: 9 }
const GAP: Record<Kind, number> = { sys: 80, boot: 120, cmd: 380, out: 240 }

type Props = { onClosing: () => void; onDone: () => void }

/** Terminal emergente: aparece sola tras romper el muro y, al terminar su secuencia, deja ver la página. */
export default function IntroTerminal({ onClosing, onDone }: Props) {
  const { t, i18n } = useTranslation()
  const lang = i18n.resolvedLanguage ?? 'en'
  const motion = useMotionOn()
  const [pos, setPos] = useState({ line: 0, ch: 0 })
  const [closing, setClosing] = useState(false)
  const body = useRef<HTMLDivElement>(null)
  const skipBtn = useRef<HTMLButtonElement>(null)

  const lines = useMemo<L[]>(() => {
    const boot = t('intro.boot', { returnObjects: true }) as unknown as string[]
    const term = t('home.terminal', { returnObjects: true }) as unknown as TermLine[]
    const date = new Intl.DateTimeFormat(lang, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date())
    return [
      { k: 'sys', t: 'yv-os 1.0 · portfolio kernel' },
      ...boot.map((b): L => ({ k: 'boot', t: b })),
      { k: 'sys', t: t('intro.lastLogin', { date }) },
      ...term.map((l): L => ({ k: l.k === 'out' ? 'out' : 'cmd', t: l.t })),
      { k: 'out', t: t('intro.launching') },
    ]
  }, [t, lang])

  const last = lines.length - 1
  const cur = Math.min(pos.line, last)
  const done = cur === last && pos.ch >= lines[last].t.length

  const close = useCallback(() => {
    if (closing) return
    setClosing(true)
    onClosing()
    window.setTimeout(onDone, 750)
  }, [closing, onClosing, onDone])

  // Con las animaciones apagadas no hay ventana: se entra directo a la página.
  useEffect(() => { if (!motion) { onClosing(); onDone() } }, [motion, onClosing, onDone])

  useEffect(() => { skipBtn.current?.focus() }, [])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [close])

  useEffect(() => {
    if (closing) return
    const line = lines[cur]
    let id = 0
    if (done) {
      id = window.setTimeout(close, 1100)
    } else if (pos.ch < line.t.length) {
      const first = pos.line === 0 && pos.ch === 0
      id = window.setTimeout(() => setPos({ line: cur, ch: pos.ch + 1 }), first ? 1000 : SPEED[line.k] * (0.6 + Math.random() * 0.8))
    } else {
      id = window.setTimeout(() => setPos({ line: cur + 1, ch: 0 }), GAP[line.k])
    }
    return () => clearTimeout(id)
  }, [pos, cur, done, closing, lines, close])

  // Como en una terminal real, el contenido sigue al cursor.
  useEffect(() => { const el = body.current; if (el) el.scrollTop = el.scrollHeight }, [pos])

  const total = lines.reduce((n, l) => n + l.t.length, 0)
  const typed = lines.slice(0, cur).reduce((n, l) => n + l.t.length, 0) + Math.min(pos.ch, lines[cur].t.length)
  const pct = done ? 100 : Math.round((typed / total) * 100)
  const caret = <span className="caret" aria-hidden="true" />

  return (
    <div className="intro" data-closing={closing} role="dialog" aria-modal="true" aria-label={t('intro.title')}>
      <div className="intro__win">
        <header className="intro__bar">
          <span className="intro__title"><i className="term__dot" />{t('intro.title')}</span>
          <span className="intro__ctl" aria-hidden="true">
            <svg width="10" height="10" viewBox="0 0 10 10"><path d="M1 5h8" stroke="currentColor" /></svg>
            <svg width="10" height="10" viewBox="0 0 10 10"><rect x="1.5" y="1.5" width="7" height="7" fill="none" stroke="currentColor" /></svg>
            <svg width="10" height="10" viewBox="0 0 10 10"><path d="M1.5 1.5l7 7M8.5 1.5l-7 7" stroke="currentColor" /></svg>
          </span>
        </header>
        <div className="intro__tabs" aria-hidden="true"><span>zsh</span><span>~</span></div>

        <div className="sr-only">{lines.map((l, i) => <p key={i}>{l.t}</p>)}</div>
        <div className="intro__body" ref={body} aria-hidden="true">
          <span className="term__scan" />
          {lines.map((l, i) => {
            if (i > cur) return null
            const shown = i < cur ? l.t : l.t.slice(0, pos.ch)
            const complete = i < cur || (i === cur && pos.ch >= l.t.length)
            const here = i === cur && !closing
            if (l.k === 'boot') {
              return (
                <p key={i} className="il il--boot">
                  <span>{shown}</span>{here && !complete && caret}
                  {complete && <><i className="il__leader" /><span className="il__ok">[ OK ]</span></>}
                </p>
              )
            }
            if (l.k === 'cmd') return <p key={i} className="il il--cmd"><span className="term__prompt">$</span> {shown}{here && caret}</p>
            return <p key={i} className={`il il--${l.k}${i === last ? ' il--launch' : ''}`}>{shown}{here && caret}</p>
          })}
        </div>

        <footer className="intro__status">
          <span className="intro__live"><i className="term__dot" />{t('intro.online')}</span>
          <span className="intro__meta" aria-hidden="true">utf-8 · {lang}</span>
          <div className="intro__progress" role="progressbar" aria-label={t('intro.progress')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
            <span style={{ transform: `scaleX(${pct / 100})` }} />
          </div>
          <span className="intro__pct" aria-hidden="true">{String(pct).padStart(3, '0')}%</span>
          <button ref={skipBtn} className="term__skip" onClick={close}>{t('intro.skip')}</button>
        </footer>
      </div>
    </div>
  )
}
