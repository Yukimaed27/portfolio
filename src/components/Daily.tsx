import { Fragment, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { DAILY, dailyLink, dayNumber, entryOfDay } from '../data/daily'
import RevealTitle from './RevealTitle'

type Text = { title: string; body: string }

/** Convierte `código` entre acentos graves en <code>. */
function Inline({ text }: { text: string }) {
  return <>{text.split('`').map((part, i) => (i % 2 ? <code key={i}>{part}</code> : <Fragment key={i}>{part}</Fragment>))}</>
}

type View = { key: string; cat: string; title: string; body: string; code?: string; link?: string }

export default function Daily() {
  const { t, i18n } = useTranslation()
  const [today] = useState(() => dayNumber())
  const [shift, setShift] = useState(0)
  const [copied, setCopied] = useState(false)
  const items = t('daily.items', { returnObjects: true }) as unknown as Text[]

  const views = useMemo<View[]>(() => {
    const own: View[] = DAILY.map((e, i) => ({ key: e.id, cat: e.cat, title: items[i]?.title ?? '', body: items[i]?.body ?? '', code: e.code, link: dailyLink(i) })).filter((v) => v.title)
    const ordered = own.length ? Array.from({ length: own.length }, (_, k) => own[entryOfDay(k)] ?? own[k]) : own
    return ordered
  }, [items])

  if (!views.length) return null
  const start = entryOfDay(today) % views.length
  const v = views[(((start + shift) % views.length) + views.length) % views.length]
  const rawDate = new Intl.DateTimeFormat(i18n.resolvedLanguage ?? 'en', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(today * 86400000 + 43200000))
  const date = rawDate.charAt(0).toUpperCase() + rawDate.slice(1)

  const copy = async () => {
    try { await navigator.clipboard.writeText(v.code ?? '') } catch { /* sin permiso */ }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <section id="daily" className="daily" aria-labelledby="daily-h">
      <RevealTitle id="daily-h" text={t('sections.daily')} />
      <p className="daily__lead">{t('daily.lead')}</p>
      <article className="daily__card" key={v.key} aria-live="polite">
        <header className="daily__bar" aria-hidden="true">
          <span className="daily__cmd"><i />$ {t('daily.cmd')}</span>
          <span className="daily__date">{shift === 0 ? `${t('daily.today')} · ` : ''}{date}</span>
        </header>
        <div className="daily__body">
          <p className="daily__cat">
            <span data-cat={v.cat}>{t(`daily.cats.${v.cat}`)}</span>
          </p>
          <h3>{v.title}</h3>
          {v.body && <p className="daily__text"><Inline text={v.body} /></p>}
          {v.code && (
            <div className="daily__code">
              <pre tabIndex={0}><code>{v.code}</code></pre>
              <button type="button" onClick={copy} aria-label={t('daily.copy')}>{copied ? t('daily.copied') : t('daily.copy')}</button>
            </div>
          )}
          <footer className="daily__foot">
            {v.link && <a href={v.link} target="_blank" rel="noopener noreferrer">{t('daily.more')} ↗</a>}
            <span className="daily__nav">
              <button type="button" onClick={() => setShift((x) => x + 1)}>{t('daily.other')} →</button>
              {shift !== 0 && <button type="button" onClick={() => setShift(0)}>{t('daily.back')}</button>}
            </span>
          </footer>
        </div>
      </article>
    </section>
  )
}
