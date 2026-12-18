import { motion } from 'framer-motion'
import { FaBalanceScale, FaCode, FaCogs, FaCube, FaLightbulb, FaMicrochip, FaPalette, FaShieldAlt } from 'react-icons/fa'
import { useSettings } from '../context/SettingsContext'
import { asset, scrollToSection } from '../utils'
import { trackEvent } from '../services/tracker'

import Availability from './Availability'
import Stats from './Stats'

const highlightIcons = [FaLightbulb, FaCogs, FaPalette, FaShieldAlt]
const techIcons = [
  ['cad', FaCube],
  ['cnc', FaCogs],
  ['arduino', FaMicrochip],
  ['web', FaCode],
  ['digitalLaw', FaBalanceScale],
]

const container = { hidden: {}, show: { transition: { staggerChildren: 0.12 } } }
const item = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
}

export default function Hero() {
  const { t, siteSettings } = useSettings()
  const cvUrl = siteSettings.cvUrl || siteSettings.cvPath
  const cvHref = cvUrl ? (cvUrl.startsWith('http') ? cvUrl : asset(cvUrl)) : ''
  const go = (e, id) => { e.preventDefault(); scrollToSection(id) }
  return (
    <section id="accueil" className="hero container">
      <motion.div className="hero-text" variants={container} initial="hidden" animate="show">
        <motion.div variants={item}><Availability /></motion.div>
        <motion.span variants={item} className="kicker">{t.hero.kicker}</motion.span>
        <motion.h1 variants={item}>
          <span className="hero-hi">{t.hero.hi} </span>
          <span className="hero-name">{t.hero.name}</span>
          <span className="hero-role">{t.hero.role}</span>
        </motion.h1>
        <motion.p variants={item}>{t.hero.text}</motion.p>
        <motion.ul variants={item} className="hero-highlights">
          {t.hero.highlights.map((label, i) => {
            const Icon = highlightIcons[i]
            return <li key={label}><Icon aria-hidden="true" />{label}</li>
          })}
        </motion.ul>
        <motion.div variants={item} className="hero-actions">
          <a href="#projets" className="btn" onClick={(e) => go(e, 'projets')}>{t.hero.cta}</a>
          <a href="#contact" className="btn btn-ghost" onClick={(e) => { trackEvent('contact_click', 'hero'); go(e, 'contact') }}>{t.hero.cta2}</a>
          {cvHref && <a href={cvHref} className="btn btn-ghost" download="CV-Alex-VEGBE.pdf" onClick={() => trackEvent('cv_download')}>{t.hero.downloadCv}</a>}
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
      >
        <div className="hero-orb">
          <div className="hero-photo">
            <img src={asset('images/alex.webp')} alt={t.about.imageAlt} width="900" height="900" fetchPriority="high" />
          </div>
          <span className="float-chip c1" aria-hidden="true">{'</>'}</span>
          <span className="float-chip c2" aria-hidden="true">{'{ }'}</span>
          <span className="float-chip c3" aria-hidden="true">{'>_'}</span>
        </div>
        <Stats className="hero-stats" />
      </motion.div>
    </section>
  )
}
