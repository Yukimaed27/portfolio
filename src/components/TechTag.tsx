import { useTranslation } from 'react-i18next'
import { docsFor } from '../data/docs'
import Logo from './Logo'

/** Etiqueta de tecnología; si hay documentación oficial es un enlace que se abre en pestaña nueva. */
export default function TechTag({ name, className = '' }: { name: string; className?: string }) {
  const { t } = useTranslation()
  const url = docsFor(name)
  if (!url) return <li className={className}><Logo name={name} size={13} />{name}</li>
  return (
    <li className={`${className} is-link`}>
      <a href={url} target="_blank" rel="noopener noreferrer" aria-label={t('skills.docsOf', { name })} title={t('skills.docsOf', { name })}><Logo name={name} size={13} />{name}</a>
    </li>
  )
}
