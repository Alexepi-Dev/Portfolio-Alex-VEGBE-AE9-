import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { FaAward, FaBookOpen, FaBriefcase, FaExternalLinkAlt, FaGraduationCap } from 'react-icons/fa'
import { useSettings } from '../context/SettingsContext'
import { journey } from '../data/content'
import { certifications } from '../data/certifications'
import { asset } from '../utils'
import Reveal from './Reveal'
import SectionHeader from './SectionHeader'

const typeIcons = {
  badge: FaAward,
  diploma: FaGraduationCap,
  training: FaBookOpen,
  experience: FaBriefcase,
}

function formatJourneyDate(date, precision, lang) {
  const locale = lang === 'fr' ? 'fr-FR' : 'en-GB'
  const options = precision === 'day'
    ? { dateStyle: 'long', timeZone: 'UTC' }
    : { year: 'numeric', month: 'long', timeZone: 'UTC' }
  return new Intl.DateTimeFormat(locale, options).format(new Date(date))
}

export default function Journey() {
  const { t, lang } = useSettings()
  const reduce = useReducedMotion()
  const timelineRef = useRef(null)
  const [activeIndex, setActiveIndex] = useState(-1)
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 78%', 'end 35%'],
  })
  const verticalProgress = useTransform(scrollYProgress, [0, 1], [0, 1])

  useEffect(() => {
    if (reduce || !timelineRef.current || typeof IntersectionObserver === 'undefined') return undefined
    const items = Array.from(timelineRef.current.querySelectorAll('.timeline-item'))
    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
      if (!visible) return
      const index = items.indexOf(visible.target)
      if (index >= 0) setActiveIndex(index)
    }, { rootMargin: '-25% 0px -45% 0px', threshold: [0.25, 0.5, 0.75] })
    items.forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [reduce])

  return (
    <section id="parcours" className="journey container">
      <SectionHeader label={t.labels.badges} title={t.journey.title} />
      <div ref={timelineRef} className="timeline-wrap">
        <motion.span
          className="timeline-progress-line"
          aria-hidden="true"
          initial={reduce ? false : { scaleX: 0 }}
          whileInView={reduce ? {} : { scaleX: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        />
        <motion.span
          className="timeline-progress-line-vertical"
          aria-hidden="true"
          style={reduce ? undefined : { scaleY: verticalProgress }}
        />
        <ol className="timeline">
          {journey.map((item, index) => {
            const entry = t.journey.items[item.id]
            const type = item.type || 'badge'
            const Icon = typeIcons[type] || FaAward
            const certification = certifications.find(({ id }) => id === item.certificationId)
            return (
              <Reveal key={item.id} as="li" className={`timeline-item${activeIndex === index ? ' is-active' : ''}`} delay={Math.min(index * 0.06, 0.3)}>
                <div className="timeline-card">
                  <motion.span
                    className="timeline-dot-glow"
                    aria-hidden="true"
                    initial={reduce ? false : { scale: 0, opacity: 0 }}
                    whileInView={reduce ? {} : { scale: 1, opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: Math.min(index * 0.05, 0.25), type: 'spring', stiffness: 260, damping: 20 }}
                  />
                  {item.image ? (
                    <img
                      src={asset(item.image)}
                      alt=""
                      width="72"
                      height="72"
                      loading="lazy"
                      className="timeline-image"
                    />
                  ) : (
                    <span className="timeline-icon" aria-hidden="true"><Icon /></span>
                  )}
                  <div className="timeline-body">
                    {item.date && <time dateTime={item.date}>{formatJourneyDate(item.date, item.precision, lang)}</time>}
                    <span className="timeline-type">{t.journey.types[type]}</span>
                    {item.issuer && <span className="timeline-issuer">{t.journey.issuers[item.issuer] || item.issuer}</span>}
                    <h3>{entry.title}</h3>
                    {entry.desc && <p>{entry.desc}</p>}
                    {certification && (
                      <div className="timeline-certificate-actions">
                        <a
                          className="timeline-certificate-link"
                          href={asset(certification.pdf)}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {t.journey.viewCertificate} <FaExternalLinkAlt aria-hidden="true" />
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </Reveal>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
