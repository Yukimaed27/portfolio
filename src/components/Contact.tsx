import { useTranslation } from 'react-i18next'
import { LINKS, openMail } from '../config'
import { siGithub } from 'simple-icons'
import { IconDownload, IconGithub, IconLinkedin, IconMail } from './icons'
import RevealTitle from './RevealTitle'

export default function Contact() {
  const { t, i18n } = useTranslation()
  const lang = (i18n.resolvedLanguage ?? 'en').toUpperCase()
  return (
    <section id="contact" className="contact" aria-labelledby="contact-h">
      <RevealTitle id="contact-h" text={t('sections.contact')} />
      <div className="contact__panel">
        <p className="contact__status"><i aria-hidden="true" />{t('contact.status')}</p>
        <p className="contact__lead">{t('contact.lead')}</p>
        <p className="contact__text">{t('contact.text')}</p>
        <div className="actions">
          <button className="btn btn--primary" onClick={openMail}><IconMail /><span>{t('contact.email')}</span></button>
          <a className="btn" href={LINKS.linkedin} target="_blank" rel="noopener noreferrer"><IconLinkedin /><span>LinkedIn</span></a>
          <a className="btn" href={LINKS.github} target="_blank" rel="noopener noreferrer"><IconGithub d={siGithub.path} /><span>GitHub</span></a>
          <a className="btn" href={`/cv/CV-Yohaldo-Vega-Quinto-${lang}.pdf`} download><IconDownload /><span>{t('home.cv')}</span></a>
        </div>
        <p className="contact__term" aria-hidden="true"><span>$</span> ./contacto --listo<i className="caret" /></p>
      </div>
      <footer className="footer">
        <span>© {new Date().getFullYear()} Yukastael · Yohaldo Vega</span>
        <span>{t('contact.footer')}</span>
      </footer>
    </section>
  )
}
