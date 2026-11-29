import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { openMail } from '../config'
import { useMotionOn } from '../hooks/usePrefs'
import type { TermLine } from '../i18n/es'

const SPEED = { cmd: 48, out: 10, cta: 55 } as const

/** Terminal que se escribe sola, carácter por carácter, con cursor parpadeante. */
export default function Terminal({ active = true, instant = false }: { active?: boolean; instant?: boolean }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.resolvedLanguage
  const lines = useMemo(() => t('home.terminal', { returnObjects: true }) as unknown as TermLine[], [t])
  const motion = useMotionOn()
  const [pos, setPos] = useState({ line: 0, ch: 0 })
  const [forced, setForced] = useState(instant)

  // Al cambiar de idioma se muestra el texto completo, sin volver a escribirlo.
  const prevLang = useRef(lang)
  useEffect(() => {
    if (prevLang.current !== lang) { prevLang.current = lang; setForced(true) }
  }, [lang])

  const last = lines.length - 1
  const done = pos.line === last && pos.ch >= lines[last].t.length
  const finished = forced || !motion || done

  useEffect(() => {
    if (!active || finished) return
    const line = lines[pos.line]
    let id = 0
    if (pos.ch < line.t.length) {
      const first = pos.line === 0 && pos.ch === 0
      const delay = first ? 700 : SPEED[line.k] * (0.6 + Math.random() * 0.8)
      id = window.setTimeout(() => setPos({ line: pos.line, ch: pos.ch + 1 }), delay)
    } else if (pos.line < last) {
      id = window.setTimeout(() => setPos({ line: pos.line + 1, ch: 0 }), line.k === 'out' ? 320 : 420)
    }
    return () => clearTimeout(id)
  }, [pos, active, finished, lines, last])

  const caret = <span className="caret" aria-hidden="true" />

  return (
    <div className="term">
      <div className="term__bar">
        <span className="term__title" aria-hidden="true"><i className="term__dot" />yukastael@portfolio ~ <b>tty/01</b></span>
        {!finished && (
          <button className="term__skip" onClick={() => setForced(true)}>{t('home.skip')}</button>
        )}
      </div>
      {!finished && (
        <div className="sr-only">
          {lines.filter((l) => l.k !== 'cta').map((l, i) => <p key={i}>{l.t}</p>)}
        </div>
      )}
      <div className="term__body" aria-hidden={!finished}>
        <span className="term__scan" aria-hidden="true" />
        {lines.map((l, i) => {
          const shown = finished || i < pos.line ? l.t : i === pos.line ? l.t.slice(0, pos.ch) : null
          if (shown === null) return null
          const showCaret = finished ? i === last : i === pos.line
          if (l.k === 'out') return <p key={i} className="term__out">{shown}{showCaret && caret}</p>
          return (
            <p key={i} className="term__cmd">
              <span className="term__prompt">$</span>{' '}
              {l.k === 'cta' && finished
                ? <button className="term__cta" onClick={openMail}>{l.t}</button>
                : shown}
              {showCaret && caret}
            </p>
          )
        })}
      </div>
    </div>
  )
}
