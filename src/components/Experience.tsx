import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ExpOther, ExpStep } from '../i18n/es'
import { useMediaQuery } from '../hooks/useSmoothScroll'
import { useMotionOn } from '../hooks/usePrefs'
import Counter from './Counter'
import RevealTitle from './RevealTitle'

// Como antes: Procetradi y sus pasos arriba, y debajo los otros trabajos, la educación y el CV. Todo va dentro de la escena fija, que ahora mide lo que mide su contenido (no una pantalla vacía) y gasta 30 svh de scroll por paso.
const STEP = 30

const CVS = [['ES', 'Español'], ['EN', 'English'], ['DE', 'Deutsch']] as const

export default function Experience() {
  const { t } = useTranslation()
  const steps = t('experience.steps', { returnObjects: true }) as unknown as ExpStep[]
  const others = t('experience.others', { returnObjects: true }) as unknown as ExpOther[]
  const motion = useMotionOn()
  const wide = useMediaQuery('(min-width: 900px) and (pointer: fine)')
  const pinned = motion && wide
  const track = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const geoTop = useRef(0)
  const [geo, setGeo] = useState<{ trackH: number; top: number } | null>(null)

  // Altura de la pista = altura de la escena + recorrido; la escena se centra en la pantalla mientras está fija.
  useLayoutEffect(() => {
    if (!pinned) { setGeo(null); return }
    const calc = () => {
      const h = stage.current?.offsetHeight ?? 0
      geoTop.current = Math.max(16, (innerHeight - h) / 2) // la escena se fija centrada en la ventana (o a 16 px si es más alta)
      setGeo({ trackH: h + ((steps.length - 1) * STEP * innerHeight) / 100, top: geoTop.current })
    }
    calc()
    addEventListener('resize', calc)
    const ro = new ResizeObserver(calc)
    if (stage.current) ro.observe(stage.current)
    return () => { removeEventListener('resize', calc); ro.disconnect() }
  }, [pinned, steps.length])

  useEffect(() => {
    if (!pinned) return
    let near = true // solo se calcula mientras la sección está cerca de la pantalla
    const io = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) onScroll() }, { rootMargin: '60% 0px' })
    if (track.current) io?.observe(track.current)
    const onScroll = () => {
      const el = track.current
      if (!el || !near) return
      const r = el.getBoundingClientRect()
      const run = r.height - (stage.current?.offsetHeight ?? 0) // recorrido en el que la escena permanece fija
      const p = Math.min(0.999, Math.max(0, ((geoTop.current) - r.top) / Math.max(1, run)))
      setActive(Math.floor(p * steps.length))
    }
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    return () => { removeEventListener('scroll', onScroll); io?.disconnect() }
  }, [pinned, steps.length])

  return (
    <section id="experience" className="exp" aria-labelledby="experience-h">
      <RevealTitle id="experience-h" text={t('sections.experience')} />

      <div ref={track} className={`exp__track${pinned ? ' is-pinned' : ''}`} style={geo ? { height: geo.trackH } : undefined}>
        <div ref={stage} className="exp__stage" style={geo ? { top: geo.top } : undefined}>
          <div className="exp__head">
            <p className="exp__tag">{t('experience.featured')}</p>
            <div className="exp__brand">
              <h3 className="exp__company">
                <img className="exp__logo b-night" src="/brand/procetradi/logo-night.webp" alt={t('experience.company')} width="536" height="106" />
                <img className="exp__logo b-day" src="/brand/procetradi/logo-day.webp" alt={t('experience.company')} width="432" height="86" />
              </h3>
            </div>
            <p className="exp__role">{t('experience.role')}</p>
            <p className="exp__period">{t('experience.period')}</p>
          </div>
          <div className="exp__steps">
            {steps.map((s, i) => (
              <article key={i} className="exp__step" data-state={!pinned || i === active ? 'on' : i < active ? 'past' : 'next'}>
                <p className="exp__n">{String(i + 1).padStart(2, '0')} / {String(steps.length).padStart(2, '0')} · {s.title}</p>
                {s.metric !== undefined && (
                  <p className="exp__metric" aria-label={`${s.metric}%`}><Counter to={s.metric} suffix="%" run={!pinned || i === active} /></p>
                )}
                <p className="exp__text">{s.text}</p>
              </article>
            ))}
            {pinned && <div className="exp__bar" aria-hidden="true"><span style={{ transform: `scaleY(${(active + 1) / steps.length})` }} /></div>}
          </div>
          <div className="exp__more">
            <h3 className="exp__sub">{t('experience.others_title')}</h3>
            <ul className="exp__list">
              {others.map((o) => (
                <li key={o.company}><span>{o.company}</span><span>{o.role}</span><span>{o.period}</span></li>
              ))}
            </ul>
            <h3 className="exp__sub">{t('experience.education_title')}</h3>
            <ul className="exp__list">
              <li><span>{t('experience.school')}</span><span>{t('experience.degree')}</span><span>{t('experience.education_detail')}</span></li>
            </ul>
            <h3 className="exp__sub">{t('experience.cv_title')}</h3>
            <div className="actions">
              {CVS.map(([code, name]) => (
                <a key={code} className="btn" href={`/cv/CV-Yohaldo-Vega-Quinto-${code}.pdf`} download lang={code.toLowerCase()}><span>{name}</span></a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
