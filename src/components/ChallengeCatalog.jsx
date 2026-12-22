import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FaArrowRight } from 'react-icons/fa'
import { useSettings } from '../context/SettingsContext'
import { challengeSets } from '../data/challenge'
import Reveal from './Reveal'

const challengeRoutes = { arduino: '/defis/arduino', web: '/defis/creation-web' }

export default function ChallengeCatalog() {
  const { t } = useSettings()
  const c = t.challenge

  return (
    <section id="defi" className="container">
      <Reveal className="section-header"><span className="eyebrow">{t.labels.challenge}</span></Reveal>
      <Reveal as="h2" className="section-title">{c.title}</Reveal>
      <Reveal as="p" className="section-lead" delay={0.05}>{c.subtitle}</Reveal>
      <div className="challenge-card-grid">
        {Object.keys(challengeSets).map((id, index) => (
          <motion.article
            key={id}
            className="challenge-card challenge-card-interactive"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            whileHover={{ y: -6 }}
            whileTap={{ scale: 0.995 }}
          >
            <motion.span className="challenge-card-spark" aria-hidden="true" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.7, delay: 0.15 + index * 0.1 }} />
            <h3>{c.challengeNames[id]}</h3>
            <p>{c[challengeSets[id].subtitleKey]}</p>
            <Link className="btn-link" to={challengeRoutes[id]}>
              {c.openChallenge} <FaArrowRight aria-hidden="true" />
            </Link>
          </motion.article>
        ))}
      </div>
    </section>
  )
}
