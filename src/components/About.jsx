import { useState } from 'react'
import { useSettings } from '../context/SettingsContext'
import { asset } from '../utils'
import Reveal from './Reveal'
import SectionHeader from './SectionHeader'
import Stats from './Stats'

export default function About() {
  const { t } = useSettings()
  const [expanded, setExpanded] = useState(false)

  return (
    <section id="apropos" className="about container">
      <Reveal className="about-image">
        <div className="circle-img">
          <img src={asset('images/alex.webp')} alt={t.about.imageAlt} width="900" height="900" loading="lazy" />
        </div>
      </Reveal>
      <Reveal className="about-content" delay={0.1}>
        <SectionHeader left title={t.about.title} />
        <p>{t.about.summary}</p>
        <div id="about-more" className="about-details" hidden={!expanded}>
          <p>{t.about.details}</p>
        </div>
        <button
          type="button"
          className="about-toggle"
          aria-expanded={expanded}
          aria-controls="about-more"
          onClick={() => setExpanded((prev) => !prev)}
        >
          {expanded ? t.about.less : t.about.more}
        </button>
        <Stats />
      </Reveal>
    </section>
  )
}
