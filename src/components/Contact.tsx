import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { DISCORD_NICK, LINKS, openMail } from '../config'
import { siDiscord, siGithub } from 'simple-icons'
import { IconGithub, IconLinkedin, IconMail } from './icons'
import RevealTitle from './RevealTitle'

export default function Contact() {
  const { t } = useTranslation()
  const [copied, setCopied] = useState(false)
  const timer = useRef(0)
  const copyDiscord = async () => {
    try { await navigator.clipboard.writeText(DISCORD_NICK) } catch { /* sin permiso: el nick sigue visible en el botón */ }
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), 2200)
  }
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
          <button className="btn btn--discord" onClick={copyDiscord} aria-label={t('contact.discordAria', { nick: DISCORD_NICK })} title={t('contact.discordAria', { nick: DISCORD_NICK })}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={siDiscord.path} /></svg>
            <span>{copied ? t('contact.discordCopied') : `Discord · ${DISCORD_NICK}`}</span>
          </button>
          <span className="sr-only" role="status" aria-live="polite">{copied ? t('contact.discordCopied') : ''}</span>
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
