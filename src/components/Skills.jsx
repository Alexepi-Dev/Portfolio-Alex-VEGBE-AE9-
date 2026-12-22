import { motion, useReducedMotion } from 'framer-motion'
import { useSettings } from '../context/SettingsContext'
import { skillGroups } from '../data/content'
import Reveal from './Reveal'
import SectionHeader from './SectionHeader'

const LEVEL_VALUE = { practical: 45, project: 72, mastered: 100 }

export default function Skills() {
  const { t } = useSettings()
  const reduce = useReducedMotion()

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
                {group.items.map(([id, level], index) => {
                  const value = LEVEL_VALUE[level] || 60
                  return (
                    <motion.li
                      className="skill-item skill-item-animated"
                      key={id}
                      initial={reduce ? false : { opacity: 0, y: 10 }}
                      whileInView={reduce ? {} : { opacity: 1, y: 0 }}
                      whileHover={reduce ? undefined : { y: -2 }}
                      viewport={{ once: true, amount: 0.55 }}
                      transition={{ duration: 0.4, delay: g * 0.06 + index * 0.035, ease: 'easeOut' }}
                    >
                      <div className="skill-row">
                        <span className="skill-name">{t.skills.items[id]}</span>
                        <span className="skill-level" data-level={level}>{t.skills.levels[level]}</span>
                      </div>
                      <div className="skill-meter" aria-hidden="true">
                        <motion.span
                          className="skill-meter-fill"
                          data-level={level}
                          initial={{ scaleX: 0 }}
                          whileInView={{ scaleX: value / 100 }}
                          viewport={{ once: true, amount: 0.7 }}
                          transition={{ duration: 0.9, delay: g * 0.08 + index * 0.06, ease: [0.22, 1, 0.36, 1] }}
                        />
                      </div>
                      <span className="sr-only">{value}%</span>
                    </motion.li>
                  )
                })}
              </ul>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}
