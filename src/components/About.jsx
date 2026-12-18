import { useState } from 'react'
import { FaCheckCircle, FaEnvelope, FaGraduationCap, FaMapMarkerAlt, FaTools, FaUser } from 'react-icons/fa'
import { useSettings } from '../context/SettingsContext'
import { asset } from '../utils'
import Reveal from './Reveal'
import SectionHeader from './SectionHeader'
import { trackEvent } from '../services/tracker'

export default function About() {
  const { t, siteSettings } = useSettings()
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
        <div className="about-media">
          <img src={asset('images/hero.webp')} alt={t.hero.imageAlt} width="1200" height="655" loading="lazy" decoding="async" />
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
