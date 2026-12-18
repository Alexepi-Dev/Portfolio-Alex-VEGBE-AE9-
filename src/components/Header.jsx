import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { FaArrowRight, FaBars, FaMoon, FaSun, FaTimes } from 'react-icons/fa'
import { useSettings } from '../context/SettingsContext'
import { hasEditorialPublications } from '../services/editorialContent'
import { testimonials } from '../data/content'
import useGoToSection from '../hooks/useGoToSection'
import { asset } from '../utils'
import { trackEvent } from '../services/tracker'

export default function Header() {
  const { t, lang, theme, toggleLang, toggleTheme } = useSettings()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [hasPublications, setHasPublications] = useState(false)
  const [active, setActive] = useState('')
  const close = useCallback(() => setOpen(false), [])
  const goToSection = useGoToSection(close)

  useEffect(() => {
    let alive = true
    hasEditorialPublications(lang).then((available) => {
      if (alive) setHasPublications(available)
    }).catch((error) => console.error('Unable to determine whether publications are available.', error))
    return () => { alive = false }
  }, [lang])

  const links = useMemo(() => {
    const all = [
      { id: 'accueil', label: t.nav.home },
      { id: 'apropos', label: t.nav.about },
      { id: 'services', label: t.nav.services },
      { id: 'projets', label: t.nav.projects },
      { id: 'commander', label: t.nav.orders },
      { id: 'publications', label: t.editorial.publications },
      { id: 'competences', label: t.nav.skills },
      { id: 'parcours', label: t.nav.journey },
      { id: 'defi', label: t.nav.challenge },
      { id: 'methode', label: t.nav.method },
      ...(testimonials.length ? [{ id: 'temoignages', label: t.nav.testimonials }] : []),
      { id: 'faq', label: t.nav.faq },
      { id: 'contact', label: t.nav.contact },
    ]
    return hasPublications ? all : all.filter(({ id }) => id !== 'publications')
  }, [t, hasPublications])

  // Met en évidence la section visible (page d'accueil uniquement)
  useEffect(() => {
    if (pathname !== '/') { setActive(''); return undefined }
    const onScroll = () => {
      const current = links.map(({ id }) => {
        const el = document.getElementById(id)
        return el ? { id, top: el.getBoundingClientRect().top } : null
      }).filter((section) => section && section.top <= 160)
        .sort((a, b) => a.top - b.top)
      setActive(current.length ? current[current.length - 1].id : '')
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [pathname, links])

  useEffect(() => { setOpen(false) }, [pathname])

  return (
    <header className="site-header">
      <div className="container header-inner">
        <a href="#accueil" className="brand" aria-label={t.header.home} onClick={(e) => goToSection(e, 'accueil')}>
          <img className="brand-mark" src={asset('images/vka-badge.svg')} alt="" aria-hidden="true" width="38" height="38" />
          <span className="brand-name">Alex K. VEGBE</span>
        </a>

        <nav id="main-nav" className={`main-nav ${open ? 'open' : ''}`} aria-label={t.nav.label}>
          <ul>
            {links.map(({ id, label }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className={active === id ? 'active' : undefined}
                  aria-current={active === id ? 'true' : undefined}
                  onClick={(e) => {
                    if (id === 'contact') trackEvent('contact_click', 'navigation')
                    goToSection(e, id)
                  }}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="header-actions">
          <button className="tool-btn lang-btn" onClick={toggleLang} aria-label={t.ui.langLabel} title={t.ui.langLabel}>
            {lang === 'fr' ? 'EN' : 'FR'}
          </button>
          <button
            className="tool-btn"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? t.ui.themeToLight : t.ui.themeToDark}
            title={theme === 'dark' ? t.ui.themeToLight : t.ui.themeToDark}
          >
            {theme === 'dark' ? <FaSun aria-hidden="true" /> : <FaMoon aria-hidden="true" />}
          </button>
          <a href="#contact" className="btn header-cta" onClick={(e) => { trackEvent('contact_click', 'header'); goToSection(e, 'contact') }}>
            {t.header.talk} <FaArrowRight aria-hidden="true" />
          </a>
          <button
            type="button"
            className="tool-btn nav-toggle"
            aria-expanded={open}
            aria-controls="main-nav"
            aria-label={t.header.menu}
            title={t.header.menu}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <FaTimes aria-hidden="true" /> : <FaBars aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  )
}
