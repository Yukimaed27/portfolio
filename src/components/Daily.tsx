import { Fragment, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { DAILY, dailyLink, dayNumber, entryOfDay } from '../data/daily'
import RevealTitle from './RevealTitle'

type Text = { title: string; body: string }

/** Convierte `código` entre acentos graves en <code>. */
function Inline({ text }: { text: string }) {
  return <>{text.split('`').map((part, i) => (i % 2 ? <code key={i}>{part}</code> : <Fragment key={i}>{part}</Fragment>))}</>
}

export default function Daily() {
  const { t, i18n } = useTranslation()
  const [today] = useState(() => dayNumber())
  const [shift, setShift] = useState(0)
  const [copied, setCopied] = useState(false)
  const items = t('daily.items', { returnObjects: true }) as unknown as Text[]
  const idx = entryOfDay(today, shift)
  const entry = DAILY[idx]
  const text = items[idx]
  const link = dailyLink(idx)
  const rawDate = new Intl.DateTimeFormat(i18n.resolvedLanguage ?? 'en', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(today * 86400000 + 43200000))
  const date = rawDate.charAt(0).toUpperCase() + rawDate.slice(1)
  if (!text) return null

  const copy = async () => {
    try { await navigator.clipboard.writeText(entry.code ?? '') } catch { /* sin permiso */ }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <section id="daily" className="daily" aria-labelledby="daily-h">
      <RevealTitle id="daily-h" text={t('sections.daily')} />
      <p className="daily__lead">{t('daily.lead')}</p>
      <article className="daily__card" key={idx} aria-live="polite">
        <header className="daily__bar" aria-hidden="true">
          <span className="daily__cmd"><i />$ {t('daily.cmd')}</span>
          <span className="daily__date">{shift === 0 ? `${t('daily.today')} · ` : ''}{date}</span>
        </header>
        <div className="daily__body">
          <p className="daily__cat"><span data-cat={entry.cat}>{t(`daily.cats.${entry.cat}`)}</span></p>
          <h3>{text.title}</h3>
          <p className="daily__text"><Inline text={text.body} /></p>
          {entry.code && (
            <div className="daily__code">
              <pre tabIndex={0}><code>{entry.code}</code></pre>
              <button type="button" onClick={copy} aria-label={t('daily.copy')}>{copied ? t('daily.copied') : t('daily.copy')}</button>
            </div>
          )}
          <footer className="daily__foot">
            {link && <a href={link} target="_blank" rel="noopener noreferrer">{t('daily.more')} ↗</a>}
            <span className="daily__nav">
              <button type="button" onClick={() => setShift((s) => s + 1)}>{t('daily.other')} →</button>
              {shift !== 0 && <button type="button" onClick={() => setShift(0)}>{t('daily.back')}</button>}
            </span>
          </footer>
        </div>
      </article>
    </section>
  )
}
