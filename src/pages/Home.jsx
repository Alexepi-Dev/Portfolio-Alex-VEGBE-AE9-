import { lazy, Suspense, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import Hero from '../components/Hero'
import Marquee from '../components/Marquee'
import About from '../components/About'
import Services from '../components/Services'
import Projects from '../components/Projects'
import Skills from '../components/Skills'
import Journey from '../components/Journey'
import ChallengeCatalog from '../components/ChallengeCatalog'
import Contact from '../components/Contact'
import CommissionSection from '../components/CommissionSection'
import WorkingProcess from '../components/WorkingProcess'
import Testimonials from '../components/Testimonials'
import FAQ from '../components/FAQ'
import ProjectCallout from '../components/ProjectCallout'
import { scrollToSection } from '../utils'

const EditorialSection = lazy(() => import('../components/EditorialSection'))

export default function Home() {
  const { state, hash } = useLocation()

  useEffect(() => {
    const target = state?.scrollTo || (hash && !hash.startsWith('#/') ? hash.slice(1) : '')
    if (!target) return undefined
    const timer = setTimeout(() => scrollToSection(target), 350)
    return () => clearTimeout(timer)
  }, [state, hash])

  return (
    <main id="main-content" tabIndex={-1}>
      <Hero />
      <Marquee />
      <About />
      <Services />
      <Projects />
      <CommissionSection />
      <Suspense fallback={null}>
        <EditorialSection />
      </Suspense>
      <Skills />
      <Journey />
      <ChallengeCatalog />
      <WorkingProcess />
      <Testimonials />
      <FAQ />
      <Contact />
      <ProjectCallout />
    </main>
  )
}
