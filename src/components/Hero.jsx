import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { FaBalanceScale, FaCode, FaCogs, FaCube, FaLightbulb, FaMicrochip, FaPalette, FaShieldAlt } from 'react-icons/fa'
import { useSettings } from '../context/SettingsContext'
import { asset, scrollToSection } from '../utils'
import { trackEvent } from '../services/tracker'

import Availability from './Availability'
import Magnetic from './Magnetic'
import Stats from './Stats'

const HeroScene = lazy(() => import('./HeroScene'))

const highlightIcons = [FaLightbulb, FaCogs, FaPalette, FaShieldAlt]
const techIcons = [
  ['cad', FaCube],
  ['cnc', FaCogs],
  ['arduino', FaMicrochip],
  ['web', FaCode],
  ['digitalLaw', FaBalanceScale],
]

const container = { hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.04 } } }
const item = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
}
const textReveal = {
  hidden: { y: '110%', opacity: 0 },
  show: { y: 0, opacity: 1, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
}

export default function Hero() {
  const { t, siteSettings } = useSettings()
  const sectionRef = useRef(null)
  const orbRef = useRef(null)
  const [showScene, setShowScene] = useState(false)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] })
  const visualY = useTransform(scrollYProgress, [0, 1], [0, 90])
  const visualRotate = useTransform(scrollYProgress, [0, 1], [0, -4])
  const textY = useTransform(scrollYProgress, [0, 1], [0, 40])
  const tiltX = useMotionValue(0)
  const tiltY = useMotionValue(0)
  const glowX = useMotionValue(50)
  const glowY = useMotionValue(35)
  const springTiltX = useSpring(tiltX, { stiffness: 180, damping: 18, mass: 0.45 })
  const springTiltY = useSpring(tiltY, { stiffness: 180, damping: 18, mass: 0.45 })
  const glowBackground = useTransform([glowX, glowY], ([x, y]) => `radial-gradient(circle at ${x}% ${y}%, color-mix(in srgb, var(--primary) 42%, transparent), transparent 58%)`)
  const cvUrl = siteSettings.cvUrl || siteSettings.cvPath
  const cvHref = cvUrl ? (cvUrl.startsWith('http') ? cvUrl : asset(cvUrl)) : ''
  const go = (e, id) => { e.preventDefault(); scrollToSection(id) }

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    const coarse = window.matchMedia?.('(pointer: coarse)')?.matches
    setShowScene(!reduced && !coarse)
  }, [])

  const canTilt = () => {
    if (typeof window === 'undefined') return false
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return false
    if (window.matchMedia?.('(pointer: coarse)')?.matches) return false
    return true
  }

  const handleOrbMove = (event) => {
    if (!canTilt() || !orbRef.current) return
    const rect = orbRef.current.getBoundingClientRect()
    const px = (event.clientX - rect.left) / rect.width
    const py = (event.clientY - rect.top) / rect.height
    tiltX.set((0.5 - py) * 14)
    tiltY.set((px - 0.5) * 16)
    glowX.set(px * 100)
    glowY.set(py * 100)
  }

  const resetOrbTilt = () => {
    tiltX.set(0)
    tiltY.set(0)
    glowX.set(50)
    glowY.set(35)
  }

  return (
    <section ref={sectionRef} id="accueil" className="hero container">
      <motion.div className="hero-text" variants={container} initial="hidden" animate="show" style={{ y: textY }}>
        <motion.div variants={item}><Availability /></motion.div>
        <motion.span variants={item} className="kicker">{t.hero.kicker}</motion.span>
        <motion.h1 variants={item} className="hero-title">
          <span className="hero-line">
            <motion.span className="hero-line-inner hero-hi" variants={textReveal}>{t.hero.hi} </motion.span>
          </span>
          <span className="hero-line">
            <motion.span className="hero-line-inner hero-name" variants={textReveal}>{t.hero.name}</motion.span>
          </span>
          <span className="hero-line">
            <motion.span className="hero-line-inner hero-role" variants={textReveal}>{t.hero.role}</motion.span>
          </span>
        </motion.h1>
        <motion.p variants={item}>{t.hero.text}</motion.p>
        <motion.ul variants={item} className="hero-highlights">
          {t.hero.highlights.map((label, i) => {
            const Icon = highlightIcons[i]
            return <li key={label}><Icon aria-hidden="true" />{label}</li>
          })}
        </motion.ul>
        <motion.div variants={item} className="hero-actions">
          <Magnetic><a href="#projets" className="btn" onClick={(e) => go(e, 'projets')}>{t.hero.cta}</a></Magnetic>
          <Magnetic><a href="#contact" className="btn btn-ghost" onClick={(e) => { trackEvent('contact_click', 'hero'); go(e, 'contact') }}>{t.hero.cta2}</a></Magnetic>
          {cvHref && <Magnetic><a href={cvHref} className="btn btn-ghost" download="CV-Alex-VEGBE.pdf" onClick={() => trackEvent('cv_download')}>{t.hero.downloadCv}</a></Magnetic>}
        </motion.div>
        <motion.div variants={item} className="hero-tech">
          <span className="hero-tech-label">{t.hero.techLabel}</span>
          <ul className="hero-tech-icons">
            {techIcons.map(([key, Icon]) => (
              <li key={key} title={t.services.items[key].title}>
                <Icon aria-hidden="true" />
                <span className="sr-only">{t.services.items[key].title}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      </motion.div>

      <motion.div
        className="hero-visual"
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        style={{ y: visualY, rotate: visualRotate }}
      >
        <motion.div
          ref={orbRef}
          className="hero-orb hero-orb-3d"
          onPointerMove={handleOrbMove}
          onPointerLeave={resetOrbTilt}
          onPointerCancel={resetOrbTilt}
          style={{ rotateX: springTiltX, rotateY: springTiltY, transformPerspective: 1100 }}
        >
          <motion.span className="hero-orb-glow" aria-hidden="true" style={{ background: glowBackground }} />
          {showScene && (
            <Suspense fallback={null}>
              <HeroScene />
            </Suspense>
          )}
          <div className="hero-photo">
            <img src={asset('images/alex.webp')} alt={t.about.imageAlt} width="900" height="900" fetchpriority="high" />
          </div>
          <span className="float-chip c1" aria-hidden="true">{'</>'}</span>
          <span className="float-chip c2" aria-hidden="true">{'{ }'}</span>
          <span className="float-chip c3" aria-hidden="true">{'>_'}</span>
        </motion.div>
        <Stats className="hero-stats" />
      </motion.div>
    </section>
  )
}
