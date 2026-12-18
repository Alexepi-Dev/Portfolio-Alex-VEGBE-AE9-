import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useSettings } from '../context/SettingsContext'
import { loadProjects, sortProjects, staticProjects } from '../services/projects'
import ProjectCard from './ProjectCard'
import SectionHeader from './SectionHeader'

const FILTERS = ['all', 'physical', 'web']

export default function Projects({ standalone = false }) {
  const { t, lang } = useSettings()
  const [filter, setFilter] = useState('all')
  const [projects, setProjects] = useState(() => sortProjects(staticProjects, lang, t.projects.items))

  useEffect(() => {
    let active = true
    loadProjects(lang).then((entries) => {
      if (active) setProjects(sortProjects(entries, lang, t.projects.items))
    })
    return () => { active = false }
  }, [lang, t.projects.items])

  const items = useMemo(() => projects.filter((project) => filter === 'all' || project.kind === filter), [filter, projects])

  return (
    <section id={standalone ? 'projects-list' : 'projets'} className={`projects container${standalone ? ' projects-page-list' : ''}`}>
      {standalone ? (
        <>
          <Link className="editorial-back projects-page-back" to="/">{t.projects.backHome}</Link>
          <SectionHeader label={t.labels.projects} title={t.projects.title} />
          <p className="projects-page-description">{t.projects.pageDescription}</p>
        </>
      ) : <SectionHeader label={t.labels.projects} title={t.projects.title} />}

      <div className="filter-bar" role="group" aria-label={t.projects.filtersLabel}>
        {FILTERS.map((key) => (
          <button
            key={key}
            type="button"
            className={`filter-chip ${filter === key ? 'is-active' : ''}`}
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
          >
            {t.projects.filters[key]}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={filter}
          className="projects-grid"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25 }}
        >
          {items.map((project, index) => (
            <ProjectCard key={project.id} project={project} kind={project.kind} index={index} />
          ))}
        </motion.div>
      </AnimatePresence>

      {!standalone && (
        <div className="section-cta">
          <Link className="btn btn-ghost" to="/projets">{t.projects.viewAll}</Link>
        </div>
      )}
    </section>
  )
}
