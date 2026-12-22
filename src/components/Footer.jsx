import { FaEnvelope, FaGithub, FaLinkedin, FaFacebook, FaMapMarkerAlt, FaWhatsapp } from 'react-icons/fa'
import { useSettings } from '../context/SettingsContext'
import { services as serviceKeys, socials } from '../data/content'
import useGoToSection from '../hooks/useGoToSection'
import { asset } from '../utils'
import { trackEvent } from '../services/tracker'
import Marquee from './Marquee'

const icons = { linkedin: FaLinkedin, github: FaGithub, facebook: FaFacebook, email: FaEnvelope }

export default function Footer() {
  const { t, siteSettings } = useSettings()
  const goToSection = useGoToSection()
  const quickLinks = [
    ['accueil', t.nav.home],
    ['apropos', t.nav.about],
    ['competences', t.nav.skills],
    ['commander', t.nav.orders],
    ['projets', t.nav.projects],
    ['parcours', t.nav.journey],
    ['contact', t.nav.contact],
  ]

  return (
    <footer>
      <div className="footer-marquee-wrap" aria-hidden="true">
        <Marquee items={t.marquee} variant="footer" label={t.footer.marqueeLabel || t.marqueeLabel} showToggle={false} />
      </div>
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <a href="#accueil" className="brand" aria-label={t.header.home} onClick={(e) => goToSection(e, 'accueil')}>
              <img className="brand-mark" src={asset('images/vka-badge.svg')} alt="" aria-hidden="true" width="38" height="38" />
              <span className="brand-name" style={{ display: 'inline' }}>Alex K. VEGBE</span>
            </a>
            <p>{t.footer.tagline}</p>
          </div>

          <nav className="footer-col" aria-label={t.footer.quickLinks}>
            <h4>{t.footer.quickLinks}</h4>
            <ul>
              {quickLinks.map(([id, label]) => (
                <li key={id}><a href={`#${id}`} onClick={(e) => { if (id === 'contact') trackEvent('contact_click', 'footer'); goToSection(e, id) }}>{label}</a></li>
              ))}
            </ul>
          </nav>

          <div className="footer-col">
            <h4>{t.footer.services}</h4>
            <ul>
              {serviceKeys.map((key) => (
                <li key={key}><a href="#services" onClick={(e) => goToSection(e, 'services')}>{t.services.items[key].title}</a></li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h4>{t.footer.connect}</h4>
            <div className="footer-socials">
              {[
                ...socials.map(({ id, label }) => ({ id, label, href: siteSettings.socials[id] })),
                ...(siteSettings.email ? [{ id: 'email', label: t.footer.email, href: `mailto:${siteSettings.email}` }] : []),
              ].filter(({ href }) => href).map(({ id, label, href }) => {
                const Icon = icons[id]
                return (
                  <a key={id} href={href} {...(id === 'email' ? {} : { target: '_blank', rel: 'noopener noreferrer' })} title={label} aria-label={label} onClick={id === 'email' ? () => trackEvent('email_click') : undefined}>
                    <Icon aria-hidden="true" />
                  </a>
                )
              })}
            </div>
            <ul className="footer-contact-list">
              {siteSettings.email && <li><a href={`mailto:${siteSettings.email}`} onClick={() => trackEvent('email_click')}><FaEnvelope aria-hidden="true" />{siteSettings.email}</a></li>}
              {siteSettings.whatsapp && <li><a href={siteSettings.whatsapp} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('whatsapp_click')}><FaWhatsapp aria-hidden="true" />{t.contact.directWhatsapp}</a></li>}
              {siteSettings.location && <li><span><FaMapMarkerAlt aria-hidden="true" />{siteSettings.location}</span></li>}
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-rights">{t.footer.rights}</p>
          <p className="footer-signature">{t.footer.signature}</p>
          <nav className="footer-legal" aria-label={t.footer.legal}>
            <a href="/mentions-legales">{t.footer.legal}</a>
            <a href="/confidentialite">{t.footer.privacy}</a>
          </nav>
        </div>
      </div>
    </footer>
  )
}
