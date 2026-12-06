import { lazy, Suspense, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useSettings } from '../context/SettingsContext'
import Hero from '../components/Hero'
import Marquee from '../components/Marquee'
import About from '../components/About'
import Services from '../components/Services'
import Projects from '../components/Projects'
import Skills from '../components/Skills'
import ChallengeCatalog from '../components/ChallengeCatalog'
import Contact from '../components/Contact'
import { scrollToSection } from '../utils'

const EditorialSection = lazy(() => import('../components/EditorialSection'))

export default function Home() {
  const { state, hash } = useLocation()
  const { t } = useSettings()

  useEffect(() => {
    const target = state?.scrollTo || (hash && !hash.startsWith('#/') ? hash.slice(1) : '')
    if (!target) return undefined
    const timer = setTimeout(() => scrollToSection(target), 350)
    return () => clearTimeout(timer)
  }, [state, hash])

  return (
    <main>
      <Hero />
      <Marquee />
      <About />
      <Services />
      <Projects />
      <Suspense fallback={
        <section id="actualites" className="editorial-section container" aria-live="polite">
          <p className="editorial-empty">{t.editorial.loading}</p>
        </section>
      }>
        <EditorialSection />
      </Suspense>
      <Skills />
      <ChallengeCatalog />
      <Contact />
    </main>
  )
}
