import { useTranslation } from 'react-i18next'
import { LINKS, openMail } from '../config'
import RoleRotator from './RoleRotator'
import Terminal from './Terminal'

export default function Home() {
  const { t, i18n } = useTranslation()
  const lang = (i18n.resolvedLanguage ?? 'en').toUpperCase()
  return (
    <section id="home" className="home" aria-labelledby="home-h">
      <h1 id="home-h" className="home__name">{t('home.name')}</h1>
      <RoleRotator />
      <Terminal instant />
      <div className="actions">
        <a className="btn" href={LINKS.linkedin} target="_blank" rel="noopener noreferrer"><span>LinkedIn</span></a>
        <a className="btn" href={LINKS.github} target="_blank" rel="noopener noreferrer"><span>GitHub</span></a>
        <button className="btn" onClick={openMail}><span>{t('home.email')}</span></button>
        <a className="btn" href={`/cv/CV-Yohaldo-Vega-Quinto-${lang}.pdf`} download><span>{t('home.cv')}</span></a>
      </div>
    </section>
  )
}
