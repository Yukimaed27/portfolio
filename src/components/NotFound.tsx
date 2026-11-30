import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMotionOn } from '../hooks/usePrefs'

/** Página 404: el dragón duerme. No muestra ni refleja la ruta pedida (evita inyección de contenido por URL). */
export default function NotFound() {
  const { t, i18n } = useTranslation()
  const motion = useMotionOn()
  const [art, setArt] = useState('/brand/dragon-sleep.webp')
  const lines = t('notfound.term', { returnObjects: true }) as unknown as { c: string; o: string }[]

  useEffect(() => {
    document.documentElement.lang = i18n.resolvedLanguage ?? 'en'
    document.title = t('notfound.title')
    const meta = document.createElement('meta')
    meta.name = 'robots'; meta.content = 'noindex'
    document.head.appendChild(meta)
    return () => { meta.remove() }
  }, [t, i18n.resolvedLanguage])

  return (
    <main className="nf" aria-labelledby="nf-h">
      <span className="nf__corner nf__corner--a" aria-hidden="true" />
      <span className="nf__corner nf__corner--b" aria-hidden="true" />
      <p className="nf__bar" aria-hidden="true"><i />yukastael@portfolio ~ <b>tty/404</b></p>
      <div className="nf__grid">
        <div className="nf__stage">
          <span className="nf__ring" aria-hidden="true" />
          <span className="nf__ring nf__ring--2" aria-hidden="true" />
          <img className="nf__art" src={art} alt="" width="1000" height="993" onError={() => setArt('/brand/emblem.png')} />
          {motion && ['z', 'Z', 'Z'].map((z, i) => <span key={i} className={`nf__z nf__z--${i + 1}`} aria-hidden="true">{z}</span>)}
        </div>
        <div className="nf__info">
          <p className="nf__tag"><span>ERR_ROUTE_NOT_FOUND</span><b>404</b></p>
          <h1 id="nf-h">{t('notfound.title')}</h1>
          <p className="nf__text">{t('notfound.text')}</p>
          <div className="nf__term" aria-hidden="true">
            {lines.map((l, i) => (
              <p key={i} style={{ '--i': i } as React.CSSProperties}><span>$</span> {l.c}<em>{l.o}</em></p>
            ))}
            <p style={{ '--i': lines.length } as React.CSSProperties}><span>$</span><i className="caret" /></p>
          </div>
          <div className="nf__actions">
            <a className="btn" href="/"><span>{t('notfound.back')}</span></a>
            <span className="nf__hint" aria-hidden="true">{t('notfound.hint')}</span>
          </div>
        </div>
      </div>
    </main>
  )
}
