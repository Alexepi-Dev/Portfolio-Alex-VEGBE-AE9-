import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import {
  FaCube, FaDraftingCompass, FaDesktop, FaCogs, FaLightbulb,
  FaMicrochip, FaPalette, FaArrowRight,
  FaGithub, FaExternalLinkAlt,
} from 'react-icons/fa'
import { useSettings } from '../context/SettingsContext'
import { resolveProjectImage } from '../services/projects'
import { trackEvent } from '../services/tracker'

const techIcons = {
  cad: { Icon: FaCube, color: 'var(--secondary)' },
  cadDrafting: { Icon: FaDraftingCompass, color: 'var(--primary)' },
  product: { Icon: FaDesktop, color: 'var(--primary)' },
  cnc: { Icon: FaCogs, color: 'var(--text-light)' },
  lamp: { Icon: FaLightbulb, color: 'var(--secondary)' },
  electronics: { Icon: FaMicrochip, color: 'var(--secondary)' },
  design: { Icon: FaPalette, color: 'var(--primary)' },
}

const ease = [0.22, 1, 0.36, 1]

export default function ProjectCard({ project, kind, index }) {
  const { t } = useSettings()
  const reduce = useReducedMotion()
  const txt = project.title ? {
    title: project.title,
    desc: project.description,
    alt: project.alt || project.title,
    process: project.process,
    material: project.material,
    materialLabel: t.projects.detail.technologies,
    cta: t.projects.detail.view,
  } : t.projects.items[project.id]
  const physical = kind === 'physical' || project.kind === 'physical'
  const isWip = project.status === 'wip'
  const detailPath = `/projets/${project.id}`
  const hasActions = Boolean(project.route || project.demo || project.github || detailPath)

  const reveal = (delay = 0) => reduce ? {} : {
    initial: { opacity: 0, y: 14 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: { duration: 0.55, delay, ease },
  }

  return (
    <motion.article
      className="project-card"
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={reduce ? {} : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, delay: index * 0.08, ease }}
      whileHover={reduce ? undefined : { y: -6 }}
    >
      {project.image && (
        <div className="project-image-container project-image-distort">
          <motion.div
            className="project-image-mask"
            aria-hidden="true"
            initial={reduce ? false : { scaleX: 1 }}
            whileInView={reduce ? {} : { scaleX: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.9, delay: index * 0.08 + 0.1, ease }}
          />
          <motion.img
            src={resolveProjectImage(project.image)}
            alt={txt.alt || txt.title}
            width={project.width || 1200}
            height={project.height || 675}
            loading="lazy"
            decoding="async"
            initial={reduce ? false : { scale: 1.06 }}
            whileInView={reduce ? {} : { scale: 1 }}
            whileHover={reduce ? undefined : { scale: 1.04, x: 3, y: -2 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.9, ease }}
          />
          <motion.span
            className="project-image-overlay"
            aria-hidden="true"
            initial={reduce ? false : { opacity: 0.15 }}
            whileHover={reduce ? undefined : { opacity: 0.72 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          />
        </div>
      )}

      <div className="project-info">
        <motion.div className="project-head" {...reveal(index * 0.02 + 0.08)}>
          <h3>{txt.title}</h3>
          <span className={`project-badge ${isWip ? 'badge-encours' : 'badge-realise'}`}>
            {isWip ? t.projects.status.wip : t.projects.status.done}
          </span>
        </motion.div>
        {physical && (txt.process || txt.material) && (
          <motion.p className="project-meta" {...reveal(index * 0.02 + 0.12)}>
            <strong>{t.projects.process} :</strong> {txt.process} | <strong>{txt.materialLabel} :</strong> {txt.material}
            {txt.electronics && <> | <strong>{txt.electronicsLabel} :</strong> {txt.electronics}</>}
          </motion.p>
        )}
        <motion.p {...reveal(index * 0.02 + 0.16)}>{txt.desc}</motion.p>

        <div className="project-foot">
          {hasActions && (
            <motion.div className="project-actions" {...reveal(index * 0.02 + 0.2)}>
              {project.route && !['/lettres-mysteres', '/calculateur-pret'].includes(project.route) && (
                <Link to={project.route} className="btn-link" onClick={() => trackEvent('project_click', project.id)}>
                  {txt.cta} <FaArrowRight aria-hidden="true" />
                </Link>
              )}
              <Link to={detailPath} className="btn-link" onClick={() => trackEvent('project_click', project.id)}>
                {t.projects.detail.view} <FaArrowRight aria-hidden="true" />
              </Link>
              {project.demo && (
                <a href={project.demo} target="_blank" rel="noopener noreferrer" className="btn-link" onClick={() => trackEvent('project_click', project.id)}>
                  {t.projects.demo} <FaExternalLinkAlt aria-hidden="true" />
                </a>
              )}
              {project.github && (
                <a href={project.github} target="_blank" rel="noopener noreferrer" className="btn-link btn-ghost" onClick={() => trackEvent('project_click', project.id)}>
                  <FaGithub aria-hidden="true" /> {t.projects.github}
                </a>
              )}
            </motion.div>
          )}
          {project.tech?.length > 0 && (
            <motion.ul className="project-tech-tags" aria-label={t.projects.stackLabel} {...reveal(index * 0.02 + 0.24)}>
              {project.tech.map((technology) => (
                <li className="project-tech-chip" key={technology}>{t.projects.tech[technology] || technology}</li>
              ))}
            </motion.ul>
          )}
          {physical && project.tech?.some((technology) => techIcons[technology]) && (
            <div className="project-icons" aria-hidden="true">
              {project.tech.filter((technology) => techIcons[technology]).map((technology) => {
                const { Icon, color } = techIcons[technology]
                return <Icon key={technology} style={{ color }} />
              })}
            </div>
          )}
        </div>
      </div>
    </motion.article>
  )
}
