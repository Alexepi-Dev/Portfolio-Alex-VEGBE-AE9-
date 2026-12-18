import { Suspense, lazy, useEffect } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
import Header from './components/Header'
import Footer from './components/Footer'
import BackToTop from './components/BackToTop'
import ScrollProgress from './components/ScrollProgress'
import Analytics from './components/Analytics'
import VisitTracker from './components/VisitTracker'
import Home from './pages/Home'
import { useSettings } from './context/SettingsContext'
import { addGoogleVerification, setPageSeo, setPersonStructuredData, setRobotsMeta, SITE_URL } from './services/seo'

const EditorialPage = lazy(() => import('./pages/EditorialPage'))
const AnagramGame = lazy(() => import('./pages/AnagramGame'))
const LoanCalculator = lazy(() => import('./pages/LoanCalculator'))
const Challenge = lazy(() => import('./components/Challenge'))
const Administration = lazy(() => import('./pages/Administration'))
const NotFound = lazy(() => import('./pages/NotFound'))
const ProjectDetail = lazy(() => import('./pages/ProjectDetail'))
const LegalPage = lazy(() => import('./pages/LegalPage'))
const WhatsAppButton = lazy(() => import('./components/WhatsAppButton'))
const AllProjects = lazy(() => import('./pages/AllProjects'))

const staticRoutes = new Set([
  '/', '/ae9', '/actualites', '/articles', '/lettres-mysteres',
  '/calculateur-pret', '/defis/arduino', '/defis/creation-web',
  '/mentions-legales', '/confidentialite', '/projets',
])

function isKnownRoute(pathname) {
  return staticRoutes.has(pathname) ||
    /^\/(actualites|articles)\/[^/]+$/.test(pathname) ||
    /^\/projets\/[^/]+$/.test(pathname)
}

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
  const isAdministration = location.pathname === '/ae9'

  useEffect(() => {
    if (location.hash.startsWith('#/')) {
      navigate(location.hash.slice(1), { replace: true })
    }
  }, [location.hash, navigate])

  useEffect(() => {
    setPersonStructuredData()
    addGoogleVerification(import.meta.env.VITE_GOOGLE_SITE_VERIFICATION)
    setRobotsMeta(location.pathname === '/ae9' || !isKnownRoute(location.pathname)
      ? 'noindex,nofollow'
      : null)

    const staticSeo = {
      '/ae9': {
        title: 'Administration | VEGBE Koffi Alex',
        description: lang === 'fr'
          ? 'Espace privé de gestion du portfolio VEGBE Koffi Alex.'
          : 'Private management area for the VEGBE Koffi Alex portfolio.',
        url: `${SITE_URL}/ae9`,
      },
      '/projets': {
        title: `${t.projects.title} | VEGBE Koffi Alex`,
        description: t.projects.pageDescription,
        url: `${SITE_URL}/projets`,
      },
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
      <VisitTracker />
      <ScrollProgress label={t.ui.scrollProgress} />
      <a className="skip-link" href="#main-content">{t.ui.skipToContent}</a>
      {!isAdministration && <Header />}
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/ae9" element={<Suspense fallback={<PageLoading />}><Administration /></Suspense>} />
          <Route path="/projets" element={<Page><Suspense fallback={<PageLoading />}><AllProjects /></Suspense></Page>} />
          <Route path="/projets/:id" element={<Page><Suspense fallback={<PageLoading />}><ProjectDetail /></Suspense></Page>} />
          <Route path="/mentions-legales" element={<Page><Suspense fallback={<PageLoading />}><LegalPage type="notice" /></Suspense></Page>} />
          <Route path="/confidentialite" element={<Page><Suspense fallback={<PageLoading />}><LegalPage type="privacy" /></Suspense></Page>} />
          <Route path="/" element={<Page><Home /></Page>} />
          <Route path="/actualites" element={<Page><Suspense fallback={<PageLoading />}><EditorialPage type="actualites" /></Suspense></Page>} />
          <Route path="/actualites/:slug" element={<Page><Suspense fallback={<PageLoading />}><EditorialPage type="actualites" /></Suspense></Page>} />
          <Route path="/articles" element={<Page><Suspense fallback={<PageLoading />}><EditorialPage type="articles" /></Suspense></Page>} />
          <Route path="/articles/:slug" element={<Page><Suspense fallback={<PageLoading />}><EditorialPage type="articles" /></Suspense></Page>} />
          <Route path="/lettres-mysteres" element={<Page><Suspense fallback={<PageLoading />}><AnagramGame /></Suspense></Page>} />
          <Route path="/calculateur-pret" element={<Page><Suspense fallback={<PageLoading />}><LoanCalculator /></Suspense></Page>} />
          <Route path="/defis/arduino" element={<Page><Suspense fallback={<PageLoading />}><Challenge challengeId="arduino" /></Suspense></Page>} />
          <Route path="/defis/creation-web" element={<Page><Suspense fallback={<PageLoading />}><Challenge challengeId="web" /></Suspense></Page>} />
          <Route path="*" element={<Page><Suspense fallback={<PageLoading />}><NotFound /></Suspense></Page>} />
        </Routes>
      </AnimatePresence>
      {!isAdministration && <Footer />}
      {!isAdministration && <BackToTop />}
      {!isAdministration && <Suspense fallback={null}><WhatsAppButton /></Suspense>}
      {!isAdministration && <Analytics />}
    </MotionConfig>
  )
}
