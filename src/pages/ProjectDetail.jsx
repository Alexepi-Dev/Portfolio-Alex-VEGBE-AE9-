import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useSettings } from '../context/SettingsContext'
import ProjectCard from '../components/ProjectCard'
import { loadProjects, resolveProjectImage } from '../services/projects'
import { setPageSeo, SITE_URL } from '../services/seo'

export default function ProjectDetail() {
  const { id } = useParams()
  const { t, lang } = useSettings()
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    loadProjects(lang).then((entries) => {
      if (!active) return
      setProjects(entries)
      setLoading(false)
    })
    return () => { active = false }
  }, [lang])

  const project = projects.find((entry) => entry.id === id)
  const staticText = project && t.projects.items[project.id]
  const text = useMemo(() => project?.title
    ? { title: project.title, description: project.description, alt: project.alt || project.title, process: project.process, material: project.material }
    : staticText, [project, staticText])
  const detail = project?.details || {}
  const gallery = project?.gallery?.length ? project.gallery : project?.image ? [project.image] : []
  const relatedIds = Array.isArray(detail.related) ? detail.related : []
  const related = projects.filter((entry) => relatedIds.includes(entry.id)).slice(0, 3)

  useEffect(() => {
    if (!text) return undefined
    const previousTitle = document.title
    setPageSeo({
      title: `${text.title} | VEGBE Koffi Alex`,
      description: text.description,
      url: `${SITE_URL}/projets/${id}`,
      image: project.image ? resolveProjectImage(project.image) : undefined,
      type: 'article',
      lang,
    })
    return () => { document.title = previousTitle }
  }, [id, lang, project, text])

  if (loading) {
    return <main id="main-content" className="editorial-page container" role="status">{t.ui.loading}</main>
  }
  if (!project || !text) {
    return (
      <main id="main-content" className="editorial-page container">
        <h1>{t.projects.detail.notFound}</h1>
        <Link className="editorial-back" to="/#projets">{t.ui.backToProjects}</Link>
      </main>
    )
  }

  const details = detail.challenge || detail.result
    ? detail
    : t.projects.items[project.id]?.details || {}
  const techLabels = (project.tech || []).map((key) => t.projects.tech[key] || key)
  const imageSrc = (image) => resolveProjectImage(image)

  return (
    <main id="main-content" tabIndex={-1} className="project-detail-page editorial-page container">
      <Link className="editorial-back" to="/#projets">{t.ui.backToProjects}</Link>
      <header className="project-detail-header">
        <span className="eyebrow">{project.kind === 'physical' ? t.projects.physical : t.projects.web}</span>
        <h1>{text.title}</h1>
        <span className={`project-badge ${project.status === 'wip' ? 'badge-encours' : 'badge-realise'}`}>
          {project.status === 'wip' ? t.projects.status.wip : t.projects.status.done}
        </span>
        <p className="editorial-description">{text.description}</p>
        {project.image && <img className="project-detail-cover" src={imageSrc(project.image)} alt={text.alt} width={project.width || 1200} height={project.height || 675} fetchPriority="high" />}
      </header>

      {gallery.length > 1 && (
        <section className="project-detail-gallery" aria-labelledby="project-gallery-heading">
          <h2 id="project-gallery-heading">{t.projects.detail.gallery}</h2>
          <div className="project-gallery-grid">
            {gallery.map((image, index) => (
              <img key={`${image}-${index}`} src={imageSrc(image)} alt={`${text.title} — ${index + 1}`} width="1200" height="675" loading="lazy" decoding="async" />
            ))}
          </div>
        </section>
      )}

      {(techLabels.length > 0 || text.process || text.material) && (
        <section className="project-detail-block">
          <h2>{t.projects.detail.technologies}</h2>
          <ul className="project-tech-list">
            {text.process && <li>{text.process}</li>}
            {text.material && <li>{text.material}</li>}
            {techLabels.map((label) => <li key={label}>{label}</li>)}
          </ul>
        </section>
      )}

      {(details.challenge || details.result) && (
        <div className="project-detail-facts">
          {details.challenge && <section><h2>{t.projects.detail.challenge}</h2><p>{details.challenge}</p></section>}
          {details.result && <section><h2>{t.projects.detail.result}</h2><p>{details.result}</p></section>}
        </div>
      )}

      {(project.demo || project.github) && (
        <div className="project-detail-links">
          {project.demo && <a className="btn" href={project.demo} target="_blank" rel="noopener noreferrer">{t.projects.demo}</a>}
          {project.github && <a className="btn btn-ghost" href={project.github} target="_blank" rel="noopener noreferrer">{t.projects.github}</a>}
          {project.route && <Link className="btn btn-ghost" to={project.route}>{t.projects.detail.view}</Link>}
        </div>
      )}

      {related.length > 0 && (
        <section className="project-related" aria-labelledby="related-projects-heading">
          <h2 id="related-projects-heading">{t.projects.detail.related}</h2>
          <div className="projects-grid">
            {related.map((entry, index) => <ProjectCard key={entry.id} project={entry} kind={entry.kind} index={index} />)}
          </div>
        </section>
      )}
    </main>
  )
}
