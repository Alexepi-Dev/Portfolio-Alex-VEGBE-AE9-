import { useSettings } from '../context/SettingsContext'
import { skillGroups } from '../data/content'
import Reveal from './Reveal'
import SectionHeader from './SectionHeader'

export default function Skills() {
  const { t } = useSettings()

  return (
    <section id="competences" className="container">
      <SectionHeader title={t.skills.title} />
      <div className="skills-wrapper">
        {skillGroups.map((group, g) => {
          const headingId = `skill-group-${group.key}`
          return (
            <Reveal key={group.key} className="skill-category" delay={g * 0.1}>
              <h3 id={headingId}>{t.skills[group.key]}</h3>
              <ul className="skill-list" aria-labelledby={headingId}>
                {group.items.map(([id, level]) => (
                  <li className="skill-item" key={id}>
                    <span className="skill-name">{t.skills.items[id]}</span>
                    <span className="skill-level" data-level={level}>{t.skills.levels[level]}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}
