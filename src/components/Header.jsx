import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { FaArrowRight, FaBars, FaMoon, FaSun, FaTimes } from 'react-icons/fa'
import { useSettings } from '../context/SettingsContext'
import { testimonials } from '../data/content'
import useGoToSection from '../hooks/useGoToSection'
import { asset } from '../utils'
import { trackEvent } from '../services/tracker'

export default function Header() {
  const { t, lang, theme, toggleLang, toggleTheme } = useSettings()
  const { pathname } = useLocation()
  const reduce = useReducedMotion()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const [indicator, setIndicator] = useState({ x: 0, width: 0, opacity: 0 })
  const navListRef = useRef(null)
  const itemRefs = useRef({})
  const close = useCallback(() => setOpen(false), [])
  const goToSection = useGoToSection(close)

  const links = useMemo(() => {
    const all = [
      { id: 'accueil', label: t.nav.home },
      { id: 'apropos', label: t.nav.about },
      { id: 'services', label: t.nav.services },
      { id: 'projets', label: t.nav.projects },
      { id: 'commander', label: t.nav.orders },
      { id: 'competences', label: t.nav.skills },
      { id: 'parcours', label: t.nav.journey },
      { id: 'defi', label: t.nav.challenge },
      { id: 'methode', label: t.nav.method },
      ...(testimonials.length ? [{ id: 'temoignages', label: t.nav.testimonials }] : []),
      { id: 'faq', label: t.nav.faq },
      { id: 'contact', label: t.nav.contact },
    ]
    return all
  }, [t])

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

  const updateIndicator = useCallback(() => {
    const list = navListRef.current
    const link = active ? itemRefs.current[active] : null
    if (!list || !link || window.matchMedia?.('(max-width: 1200px)')?.matches) {
      setIndicator((prev) => (prev.opacity === 0 ? prev : { ...prev, opacity: 0 }))
      return
    }
    const listRect = list.getBoundingClientRect()
    const rect = link.getBoundingClientRect()
    const next = { x: rect.left - listRect.left + 10, width: Math.max(0, rect.width - 20), opacity: 1 }
    setIndicator((prev) => (prev.x === next.x && prev.width === next.width && prev.opacity === next.opacity ? prev : next))
  }, [active])

  useEffect(() => { updateIndicator() }, [updateIndicator, links, lang])
  useEffect(() => {
    window.addEventListener('resize', updateIndicator)
    return () => window.removeEventListener('resize', updateIndicator)
  }, [updateIndicator])

  return (
    <header className="site-header">
      <div className="container header-inner">
        <a href="#accueil" className="brand" aria-label={t.header.home} onClick={(e) => goToSection(e, 'accueil')}>
          <img className="brand-mark" src={asset('images/vka-badge.svg')} alt="" aria-hidden="true" width="38" height="38" />
          <span className="brand-name">Alex K. VEGBE</span>
        </a>

        <nav id="main-nav" className={`main-nav ${open ? 'open' : ''}`} aria-label={t.nav.label}>
          <ul ref={navListRef}>
            {links.map(({ id, label }) => (
              <li key={id}>
                <a
                  ref={(node) => { itemRefs.current[id] = node }}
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
            <motion.span
              className="nav-indicator"
              aria-hidden="true"
              initial={false}
              animate={{ x: indicator.x, width: indicator.width, opacity: indicator.opacity }}
              transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 38, mass: 0.3 }}
            />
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
