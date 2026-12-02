import { useTranslation } from 'react-i18next'
import { LINKS } from '../config'
import { siGithub } from 'simple-icons'
import { IconGithub, IconLinkedin } from './icons'
import RoleRotator from './RoleRotator'
import Terminal from './Terminal'
import Wave from './Wave'

export default function Home() {
  const { t } = useTranslation()
  return (
    <section id="home" className="home" aria-labelledby="home-h">
      <img className="home__art b-night" src="/brand/dragon.webp" alt="" width="900" height="882" aria-hidden="true" />
      <img className="home__art b-day" src="/brand/dragon-day.webp" alt="" width="900" height="882" aria-hidden="true" />
      <h1 id="home-h" className="home__name"><span className="home__y">{t('home.name').charAt(0)}</span>{t('home.name').slice(1)}</h1>
      <i className="home__rule" aria-hidden="true" />
      <p className="home__tag">{t('home.tagline')}</p>
      <RoleRotator />
      <div className="home__row">
        <Terminal instant />
        <aside className="home__side">
          <figure className="home__photo">
            <img src="/brand/yo.webp" alt={t('home.photoAlt')} width="720" height="720" />
            <figcaption>Yohaldo Vega</figcaption>
          </figure>
          <div className="home__links">
            <a className="btn" href={LINKS.linkedin} target="_blank" rel="noopener noreferrer"><IconLinkedin /><span>LinkedIn</span></a>
            <a className="btn" href={LINKS.github} target="_blank" rel="noopener noreferrer"><IconGithub d={siGithub.path} /><span>GitHub</span></a>
          </div>
        </aside>
      </div>
      <Wave className="home__wave" />
    </section>
  )
}
