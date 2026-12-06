import { Suspense, lazy, useEffect } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
import Header from './components/Header'
import SectionNavigation from './components/SectionNavigation'
import Footer from './components/Footer'
import BackToTop from './components/BackToTop'
import Home from './pages/Home'
import { useSettings } from './context/SettingsContext'
import { addGoogleVerification, setPageSeo, setPersonStructuredData, SITE_URL } from './services/seo'

const EditorialPage = lazy(() => import('./pages/EditorialPage'))
const AnagramGame = lazy(() => import('./pages/AnagramGame'))
const LoanCalculator = lazy(() => import('./pages/LoanCalculator'))
const Challenge = lazy(() => import('./components/Challenge'))

const pageVariants = {
  initial: { opacity: 0, y: 24 },
  enter: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
  exit: { opacity: 0, y: -16, transition: { duration: 0.25, ease: 'easeIn' } },
}

function Page({ children }) {
  return <motion.div variants={pageVariants} initial="initial" animate="enter" exit="exit">{children}</motion.div>
}

function PageLoading() {
  const { t } = useSettings()
  return (
    <main id="main-content" tabIndex={-1} className="editorial-page container" role="status" aria-live="polite">
      <p className="editorial-empty">{t.ui.loading}</p>
    </main>
  )
}

export default function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const { lang, t } = useSettings()

  useEffect(() => {
    if (location.hash.startsWith('#/')) {
      navigate(location.hash.slice(1), { replace: true })
    }
  }, [location.hash, navigate])

  useEffect(() => {
    setPersonStructuredData()
    addGoogleVerification(import.meta.env.VITE_GOOGLE_SITE_VERIFICATION)

    const staticSeo = {
      '/': {
        title: lang === 'fr'
          ? 'VEGBE Koffi Alex — Concepteur technique & Développeur'
          : 'VEGBE Koffi Alex — Technical Designer & Developer',
        description: lang === 'fr'
          ? "Portfolio de VEGBE Koffi Alex, concepteur technique spécialisé en modélisation 3D, CNC, Arduino, droit du numérique et développement web."
          : "Portfolio of VEGBE Koffi Alex, technical designer specialising in 3D modelling, CNC, Arduino, digital law and web development.",
        url: `${SITE_URL}/`,
      },
      '/lettres-mysteres': {
        title: `${t.projects.items.lettres.title} | VEGBE Koffi Alex`,
        description: t.projects.items.lettres.desc,
        url: `${SITE_URL}/lettres-mysteres`,
      },
      '/calculateur-pret': {
        title: `${t.projects.items.pret.title} | VEGBE Koffi Alex`,
        description: t.projects.items.pret.desc,
        url: `${SITE_URL}/calculateur-pret`,
      },
      '/defis/arduino': {
        title: `${t.challenge.arduinoTitle} | VEGBE Koffi Alex`,
        description: t.challenge.arduinoSubtitle,
        url: `${SITE_URL}/defis/arduino`,
      },
      '/defis/creation-web': {
        title: `${t.challenge.webTitle} | VEGBE Koffi Alex`,
        description: t.challenge.webSubtitle,
        url: `${SITE_URL}/defis/creation-web`,
      },
    }

    const meta = staticSeo[location.pathname]
    if (meta) {
      setPageSeo({ ...meta, lang })
    }
  }, [lang, location.pathname, t])

  useEffect(() => {
    if (!location.state?.scrollTo && !location.hash) window.scrollTo(0, 0)
  }, [location.pathname, location.state, location.hash])

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#main-content">{t.ui.skipToContent}</a>
      <Header />
      <SectionNavigation />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Page><Home /></Page>} />
          <Route path="/actualites" element={<Page><Suspense fallback={<PageLoading />}><EditorialPage type="actualites" /></Suspense></Page>} />
          <Route path="/actualites/:slug" element={<Page><Suspense fallback={<PageLoading />}><EditorialPage type="actualites" /></Suspense></Page>} />
          <Route path="/articles" element={<Page><Suspense fallback={<PageLoading />}><EditorialPage type="articles" /></Suspense></Page>} />
          <Route path="/articles/:slug" element={<Page><Suspense fallback={<PageLoading />}><EditorialPage type="articles" /></Suspense></Page>} />
          <Route path="/lettres-mysteres" element={<Page><Suspense fallback={<PageLoading />}><AnagramGame /></Suspense></Page>} />
          <Route path="/calculateur-pret" element={<Page><Suspense fallback={<PageLoading />}><LoanCalculator /></Suspense></Page>} />
          <Route path="/defis/arduino" element={<Page><Suspense fallback={<PageLoading />}><Challenge challengeId="arduino" /></Suspense></Page>} />
          <Route path="/defis/creation-web" element={<Page><Suspense fallback={<PageLoading />}><Challenge challengeId="web" /></Suspense></Page>} />
          <Route path="*" element={<Page><Home /></Page>} />
        </Routes>
      </AnimatePresence>
      <Footer />
      <BackToTop />
    </MotionConfig>
  )
}
