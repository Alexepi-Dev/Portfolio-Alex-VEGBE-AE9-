import { FaArrowRight, FaEnvelope, FaPhone } from 'react-icons/fa'
import { useSettings } from '../context/SettingsContext'
import useGoToSection from '../hooks/useGoToSection'
import { trackEvent } from '../services/tracker'

export default function ProjectCallout() {
  const { t, siteSettings } = useSettings()
  const goToSection = useGoToSection()
  const phoneHref = siteSettings.phone?.replace(/[^\d+]/g, '')

  return (
    <section className="container project-callout" aria-labelledby="project-callout-title">
      <div>
        <span className="eyebrow">{t.projectCallout.eyebrow}</span>
        <h2 id="project-callout-title">{t.projectCallout.title}</h2>
      </div>
      <div className="project-callout-contact">
        {siteSettings.email && (
          <a href={`mailto:${siteSettings.email}`} onClick={() => trackEvent('email_click')}>
            <FaEnvelope aria-hidden="true" />{siteSettings.email}
          </a>
        )}
        {phoneHref && (
          <a href={`tel:${phoneHref}`} onClick={() => trackEvent('contact_click', 'phone')}>
            <FaPhone aria-hidden="true" />{siteSettings.phone}
          </a>
        )}
      </div>
      <a href="#contact" className="btn" onClick={(event) => { trackEvent('contact_click', 'project_callout'); goToSection(event, 'contact') }}>
        {t.projectCallout.button} <FaArrowRight aria-hidden="true" />
      </a>
    </section>
  )
}
