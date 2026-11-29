import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMotionOn } from '../hooks/usePrefs'

/** El rol se escribe, se repliega y se vuelve a desplegar con otro texto. */
export default function RoleRotator() {
  const { t } = useTranslation()
  const roles = t('home.roles', { returnObjects: true }) as unknown as string[]
  const motion = useMotionOn()
  const [s, setS] = useState({ i: 0, n: 0, erase: false })

  useEffect(() => {
    if (!motion) return
    const word = roles[s.i] ?? ''
    let id = 0
    if (!s.erase) {
      id = s.n < word.length
        ? window.setTimeout(() => setS({ ...s, n: s.n + 1 }), 90)
        : window.setTimeout(() => setS({ ...s, erase: true }), 1800)
    } else {
      id = s.n > 0
        ? window.setTimeout(() => setS({ ...s, n: s.n - 1 }), 45)
        : window.setTimeout(() => setS({ i: (s.i + 1) % roles.length, n: 0, erase: false }), 350)
    }
    return () => clearTimeout(id)
  }, [s, motion, roles])

  const text = motion ? (roles[s.i] ?? '').slice(0, s.n) : roles.join(' · ')
  return (
    <p className="role">
      <span className="sr-only">{roles.join(' / ')}</span>
      <span aria-hidden="true">{text}{motion && <span className="caret" />}</span>
    </p>
  )
}
