import { useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { FaCheckCircle, FaEnvelope, FaGraduationCap, FaMapMarkerAlt, FaTools, FaUser } from 'react-icons/fa'
import { useSettings } from '../context/SettingsContext'
import { asset } from '../utils'
import Reveal from './Reveal'
import SectionHeader from './SectionHeader'
import { trackEvent } from '../services/tracker'

function AboutTechnicalDrawing({ reduce }) {
  const draw = (delay = 0) => reduce ? {} : {
    initial: { pathLength: 0, opacity: 0 },
    whileInView: { pathLength: 1, opacity: 1 },
    viewport: { once: true, amount: 0.35 },
    transition: { duration: 1.1, delay, ease: [0.22, 1, 0.36, 1] },
  }
  const fade = (delay = 0) => reduce ? {} : {
    initial: { opacity: 0 },
    whileInView: { opacity: 1 },
    viewport: { once: true, amount: 0.35 },
    transition: { duration: 0.6, delay },
  }

  return (
    <svg className="about-tech-drawing" viewBox="0 0 1200 655" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <pattern id="about-grid" width="80" height="80" patternUnits="userSpaceOnUse">
          <path d="M 80 0 L 0 0 0 80" fill="none" stroke="currentColor" strokeWidth="0.8" />
        </pattern>
      </defs>
      <motion.rect width="100%" height="100%" fill="url(#about-grid)" className="about-tech-grid" {...fade(0.1)} />
      <motion.rect x="60" y="52" width="1080" height="551" rx="2" fill="none" stroke="currentColor" strokeWidth="1.2" {...draw(0.1)} />
      <motion.line x1="60" y1="327" x2="1140" y2="327" stroke="currentColor" strokeWidth="0.8" {...draw(0.25)} />
      <motion.line x1="600" y1="52" x2="600" y2="603" stroke="currentColor" strokeWidth="0.8" {...draw(0.3)} />
      <motion.circle cx="600" cy="327" r="118" fill="none" stroke="currentColor" strokeWidth="1" {...draw(0.35)} />
      <motion.circle cx="600" cy="327" r="5" fill="none" stroke="currentColor" strokeWidth="1" {...draw(0.45)} />
      {/* corner markers */}
      {[[60,52,1,1],[1140,52,-1,1],[60,603,1,-1],[1140,603,-1,-1]].map(([x,y,dx,dy], i) => (
        <motion.path key={i} d={`M ${x} ${y + dy*22} L ${x} ${y} L ${x + dx*22} ${y}`} fill="none" stroke="currentColor" strokeWidth="1.4" {...draw(0.15 + i * 0.05)} />
      ))}
      {/* dimension ticks */}
      {[260, 600, 940].map((x, i) => (
        <motion.line key={x} x1={x} y1="44" x2={x} y2="60" stroke="currentColor" strokeWidth="1" {...fade(0.5 + i * 0.05)} />
      ))}
      {[180, 327, 474].map((y, i) => (
        <motion.line key={y} x1="52" y1={y} x2="68" y2={y} stroke="currentColor" strokeWidth="1" {...fade(0.55 + i * 0.05)} />
      ))}
    </svg>
  )
}

export default function About() {
  const { t, siteSettings } = useSettings()
  const reduce = useReducedMotion()
  const [expanded, setExpanded] = useState(false)
  const info = t.about.info
  const items = [
    [FaUser, info.profile, info.profileValue],
    [FaGraduationCap, info.training, info.trainingValue],
    [FaTools, info.fields, info.fieldsValue],
    [FaCheckCircle, info.availability, siteSettings.available ? info.open : info.closed],
    ...(siteSettings.location ? [[FaMapMarkerAlt, info.location, siteSettings.location]] : []),
    ...(siteSettings.email ? [[FaEnvelope, info.email, siteSettings.email, `mailto:${siteSettings.email}`]] : []),
  ]

  return (
    <section id="apropos" className="about container">
      <Reveal className="about-image">
        <div className="about-media image-reveal blueprint-reveal">
          <motion.img
            src={asset('images/hero.webp')}
            alt={t.hero.imageAlt}
            width="1200"
            height="655"
            loading="lazy"
            decoding="async"
            initial={reduce ? false : { scale: 1.08, y: 14, filter: 'saturate(0.35) brightness(0.82)' }}
            whileInView={reduce ? {} : { scale: 1, y: 0, filter: 'saturate(1) brightness(1)' }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
          />
          <span className="image-reveal-curtain" aria-hidden="true" />
          <motion.div
            className="blueprint-overlay"
            aria-hidden="true"
            initial={reduce ? false : { opacity: 1 }}
            whileInView={reduce ? {} : { opacity: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 1.2, delay: 0.45, ease: 'easeOut' }}
          >
            <AboutTechnicalDrawing reduce={reduce} />
            <div className="blueprint-tags">
              {(t.about.highlights || []).slice(0, 3).map((line, index) => (
                <motion.span
                  key={line}
                  initial={reduce ? false : { opacity: 0, y: 8 }}
                  whileInView={reduce ? {} : { opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.35 + index * 0.08, duration: 0.45 }}
                >
                  {line}
                </motion.span>
              ))}
            </div>
          </motion.div>
        </div>
      </Reveal>
      <Reveal className="about-content" delay={0.1}>
        <SectionHeader left title={t.about.title} />
        <p>{t.about.summary}</p>
        <div id="about-more" className="about-details" hidden={!expanded}>
          <p>{t.about.details}</p>
        </div>
        <ul className="about-info">
          {items.map(([Icon, label, value, href]) => (
            <li key={label}>
              <Icon aria-hidden="true" />
              <span>
                <small>{label}</small>
                {href ? <a href={href} onClick={() => trackEvent('email_click')}>{value}</a> : <strong>{value}</strong>}
              </span>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="about-toggle"
          aria-expanded={expanded}
          aria-controls="about-more"
          onClick={() => setExpanded((prev) => !prev)}
        >
          {expanded ? t.about.less : t.about.more}
        </button>
      </Reveal>
    </section>
  )
}
