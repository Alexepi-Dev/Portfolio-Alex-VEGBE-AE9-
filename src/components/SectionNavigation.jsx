import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  FaBriefcase,
  FaEnvelope,
  FaHome,
  FaLightbulb,
  FaNewspaper,
  FaPuzzlePiece,
  FaRoute,
  FaTools,
  FaUser,
} from 'react-icons/fa'
import { useSettings } from '../context/SettingsContext'
import { hasEditorialPublications } from '../services/editorialContent'
import { scrollToSection } from '../utils'

const sectionIcons = [
  { id: 'accueil', label: (t) => t.nav.home, Icon: FaHome },
  { id: 'apropos', label: (t) => t.nav.about, Icon: FaUser },
  { id: 'services', label: (t) => t.nav.services, Icon: FaTools },
  { id: 'projets', label: (t) => t.nav.projects, Icon: FaBriefcase },
  { id: 'publications', label: (t) => t.editorial.publications, Icon: FaNewspaper },
  { id: 'competences', label: (t) => t.nav.skills, Icon: FaLightbulb },
  { id: 'parcours', label: (t) => t.nav.journey, Icon: FaRoute },
  { id: 'defi', label: (t) => t.nav.challenge, Icon: FaPuzzlePiece },
  { id: 'contact', label: (t) => t.nav.contact, Icon: FaEnvelope },
]

export default function SectionNavigation() {
  const { t, lang } = useSettings()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [hasPublications, setHasPublications] = useState(false)

  useEffect(() => {
    let active = true
    hasEditorialPublications(lang).then((available) => {
      if (active) setHasPublications(available)
    }).catch((error) => console.error('Unable to determine whether publications are available.', error))
    return () => { active = false }
  }, [lang])

  const goToSection = (event, id) => {
    event.preventDefault()
    if (pathname === '/') {
      scrollToSection(id)
      return
    }
    navigate('/', { state: { scrollTo: id } })
  }

  const visibleIcons = hasPublications
    ? sectionIcons
    : sectionIcons.filter(({ id }) => id !== 'publications')

  return (
    <nav className="section-navigation" aria-label={t.nav.label}>
      {visibleIcons.map(({ id, label, Icon }) => {
        const sectionLabel = label(t)
        return (
          <a
            key={id}
            href={`#${id}`}
            aria-label={sectionLabel}
            title={sectionLabel}
            onClick={(event) => goToSection(event, id)}
          >
            <Icon aria-hidden="true" />
            <span>{sectionLabel}</span>
          </a>
        )
      })}
    </nav>
  )
}
