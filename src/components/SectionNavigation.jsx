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
import { loadEditorialCollection } from '../services/editorialContent'
import { scrollToSection } from '../utils'

const sectionIcons = [
  { id: 'accueil', label: (t) => t.nav.home, Icon: FaHome },
  { id: 'apropos', label: (t) => t.nav.about, Icon: FaUser },
  { id: 'services', label: (t) => t.nav.services, Icon: FaTools },
  { id: 'projets', label: (t) => t.nav.projects, Icon: FaBriefcase },
  { id: 'actualites', label: (t) => t.editorial.news, Icon: FaNewspaper },
  { id: 'competences', label: (t) => t.nav.skills, Icon: FaLightbulb },
  { id: 'parcours', label: (t) => t.nav.journey, Icon: FaRoute },
  { id: 'defi', label: (t) => t.nav.challenge, Icon: FaPuzzlePiece },
  { id: 'contact', label: (t) => t.nav.contact, Icon: FaEnvelope },
]

export default function SectionNavigation() {
  const { t } = useSettings()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [hasNews, setHasNews] = useState(false)

  useEffect(() => {
    let active = true
    loadEditorialCollection('actualites').then((items) => {
      if (active) setHasNews(items.length > 0)
    })
    return () => { active = false }
  }, [])

  const goToSection = (event, id) => {
    event.preventDefault()
    if (pathname === '/') {
      scrollToSection(id)
      return
    }
    navigate('/', { state: { scrollTo: id } })
  }

  const visibleIcons = hasNews
    ? sectionIcons
    : sectionIcons.filter(({ id }) => id !== 'actualites')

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
