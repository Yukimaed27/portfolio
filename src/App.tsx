import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Banner, { shouldShowBanner } from './components/Banner'
import Experience from './components/Experience'
import IntroTerminal from './components/IntroTerminal'
import Home from './components/Home'
import { useSmoothScroll } from './hooks/useSmoothScroll'
import Skills from './components/Skills'
import Projects from './components/Projects'
import Daily from './components/Daily'
import Contact from './components/Contact'
import TerminalCursor from './components/TerminalCursor'
import SideNav, { SECTIONS } from './components/SideNav'

function shouldRunIntro() {
  if (document.documentElement.dataset.motion === 'off') return false
  try { return !sessionStorage.getItem('introDone') || new URLSearchParams(location.search).has('banner') } catch { return true }
}

export default function App() {
  const { t, i18n } = useTranslation()
  const [bannerOn, setBannerOn] = useState(shouldShowBanner)
  const [broken, setBroken] = useState(!bannerOn)
  useSmoothScroll()
  const [intro, setIntro] = useState<'pending' | 'closing' | 'done'>(() => shouldRunIntro() ? 'pending' : 'done')
  const onBreak = useCallback(() => setBroken(true), [])
  const onIntroClosing = useCallback(() => { setIntro((v) => (v === 'pending' ? 'closing' : v)); try { sessionStorage.setItem('introDone', '1') } catch { /* ok */ } }, [])
  const onIntroDone = useCallback(() => setIntro('done'), [])
  const onGone = useCallback(() => setBannerOn(false), [])

  useEffect(() => {
    document.documentElement.lang = i18n.resolvedLanguage ?? 'en'
    document.title = t('meta.title')
    document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.description'))
  }, [t, i18n.resolvedLanguage])

  return (
    <>
      <div className={`page${intro === 'pending' ? ' is-hidden' : ''}`} inert={bannerOn || intro === 'pending'}>
      <SideNav />
      <main>
        {SECTIONS.map((id) => {
          switch (id) {
            case 'home': return <Home key={id} />
            case 'daily': return <Daily key={id} />
            case 'experience': return <Experience key={id} />
            case 'skills': return <Skills key={id} />
            case 'projects': return <Projects key={id} />
            case 'contact': return <Contact key={id} />
          }
        })}
      </main>
      </div>
      <TerminalCursor />
      {broken && intro !== 'done' && <IntroTerminal onClosing={onIntroClosing} onDone={onIntroDone} />}
      {bannerOn && <Banner onBreak={onBreak} onGone={onGone} />}
    </>
  )
}
