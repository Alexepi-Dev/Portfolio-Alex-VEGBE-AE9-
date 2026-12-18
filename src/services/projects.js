import { physicalProjects, webProjects } from '../data/content'
import en from '../i18n/en'
import fr from '../i18n/fr'
import { isSupabaseConfigured, supabase } from './supabase'

export const staticProjects = [
  ...physicalProjects.map((project) => ({ ...project, kind: 'physical' })),
  ...webProjects.map((project) => ({ ...project, kind: 'web' })),
]

export function buildLegacyProjectRecords() {
  return staticProjects.map((project, index) => {
    const french = fr.projects.items[project.id]
    const english = en.projects.items[project.id]
    const related = project.details?.related || []
    const details = (localized) => ({
      challenge: localized?.details?.challenge || '',
      result: localized?.details?.result || '',
      related,
    })

    return {
      id: project.id,
      kind: project.kind,
      title_fr: french.title,
      title_en: english.title,
      description_fr: french.desc,
      description_en: english.desc,
      alt_fr: french.alt || french.title,
      alt_en: english.alt || english.title,
      status: project.status === 'wip' ? 'in_progress' : project.status,
      category: '',
      image: project.image,
      width: project.width,
      height: project.height,
      process: french.process || '',
      process_fr: french.process || '',
      process_en: english.process || '',
      material: french.material || '',
      material_fr: french.material || '',
      material_en: english.material || '',
      tech: project.tech || [],
      gallery: project.gallery || [],
      details_fr: details(french),
      details_en: details(english),
      links: { route: project.route || '', demo: '', github: '' },
      sort_order: index,
      published: true,
    }
  })
}

export function sortProjects(projects, lang = 'fr', translatedProjects = {}) {
  if (projects.length && projects.every((project) => Number.isFinite(project.sort_order))) {
    return [...projects].sort((a, b) => a.sort_order - b.sort_order)
  }
  return [...projects].sort((a, b) => {
    const titleA = a.title || translatedProjects[a.id]?.title || ''
    const titleB = b.title || translatedProjects[b.id]?.title || ''
    return titleA.localeCompare(titleB, lang === 'fr' ? 'fr' : 'en', { sensitivity: 'base' })
  })
}

function mapDatabaseProject(entry, lang) {
  const suffix = lang === 'en' ? 'en' : 'fr'
  const externalUrl = (value) => {
    try {
      const url = new URL(value)
      return url.protocol === 'https:' ? url.href : ''
    } catch {
      return ''
    }
  }
  const internalRoute = (value) => typeof value === 'string' && value.startsWith('/') && !value.startsWith('//')
    ? value
    : ''
  return {
    id: entry.id,
    kind: entry.kind,
    status: entry.status === 'in_progress' ? 'wip' : entry.status,
    title: entry[`title_${suffix}`] || entry.title_fr,
    description: entry[`description_${suffix}`] || entry.description_fr,
    alt: entry[`alt_${suffix}`] || entry.alt_fr || entry.title_fr,
    category: entry.category,
    image: entry.image,
    width: entry.width,
    height: entry.height,
    gallery: Array.isArray(entry.gallery) ? entry.gallery : [],
    tech: Array.isArray(entry.tech) ? entry.tech : [],
    process: entry[`process_${suffix}`] || entry.process || '',
    material: entry[`material_${suffix}`] || entry.material || '',
    route: internalRoute(entry.links?.route),
    demo: externalUrl(entry.links?.demo || ''),
    github: externalUrl(entry.links?.github || ''),
    details: entry[`details_${suffix}`] || entry.details_fr || {},
    sort_order: entry.sort_order,
  }
}

export async function loadProjects(lang = 'fr') {
  if (!isSupabaseConfigured) return staticProjects

  try {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('published', true)
      .order('sort_order', { ascending: true })

    if (error) throw error
    return data?.length ? data.map((entry) => mapDatabaseProject(entry, lang)) : staticProjects
  } catch (error) {
    console.error('Unable to load public projects; using local project data.', error)
    return staticProjects
  }
}

export function resolveProjectImage(image, baseUrl = import.meta.env.BASE_URL) {
  if (!image) return ''
  if (/^https:\/\//i.test(image) || /^data:image\//i.test(image)) return image
  return `${baseUrl}${image.replace(/^\/+/, '')}`
}
