import { readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { parse } from 'yaml'
import { loadEnv } from 'vite'
import { physicalProjects, webProjects } from '../src/data/content.js'

const ROOT = process.cwd()
const PUBLIC_DIR = path.join(ROOT, 'public')
const DEFAULT_SITE_URL = 'https://alexvegbeae9.netlify.app'
const STATIC_PATHS = [
  '/',
  '/projets',
  '/actualites',
  '/articles',
  '/lettres-mysteres',
  '/calculateur-pret',
  '/defis/arduino',
  '/defis/creation-web',
  '/mentions-legales',
  '/confidentialite',
]

export function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export function buildSitemap(entries) {
  const siteUrl = (process.env.VITE_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '')
  const unique = new Map()
  for (const entry of entries) {
    const pathname = entry.path.startsWith('/') ? entry.path : `/${entry.path}`
    if (/^\/(?:admin|administration|ae9)(?:\/|$)/.test(pathname)) continue
    const previous = unique.get(pathname)
    unique.set(pathname, {
      ...previous,
      ...entry,
      lastmod: entry.lastmod || previous?.lastmod,
    })
  }

  const urls = [...unique.values()].sort((a, b) => a.path.localeCompare(b.path))
  const body = urls.map(({ path: pathname, lastmod }) => {
    const loc = escapeXml(`${siteUrl}${pathname === '/' ? '/' : pathname}`)
    const lastModified = lastmod && !Number.isNaN(Date.parse(lastmod))
      ? `<lastmod>${new Date(lastmod).toISOString().slice(0, 10)}</lastmod>`
      : ''
    return `  <url><loc>${loc}</loc>${lastModified}<changefreq>monthly</changefreq></url>`
  }).join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`
}

async function getMarkdownRoutes(type) {
  const directory = path.join(ROOT, 'src', 'content', type)
  const files = await readdir(directory, { withFileTypes: true })
  const routes = []
  for (const file of files) {
    if (!file.isFile() || !file.name.endsWith('.md')) continue
    const source = await readFile(path.join(directory, file.name), 'utf8')
    const frontMatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---/)
    if (!frontMatter) continue
    const attributes = parse(frontMatter[1]) || {}
    if (attributes.status === 'draft' || !attributes.title || !attributes.date || Number.isNaN(Date.parse(attributes.date))) continue
    routes.push({
      path: `/${type}/${file.name.replace(/\.md$/i, '')}`,
      lastmod: attributes.date instanceof Date ? attributes.date.toISOString() : attributes.date,
    })
  }
  return routes
}

async function getSupabaseRoutes() {
  const projectUrl = process.env.VITE_SUPABASE_URL?.trim()
  const publishableKey = process.env.VITE_SUPABASE_ANON_KEY?.trim()
  if (!projectUrl || !publishableKey) return []

  const baseUrl = projectUrl.replace(/\/+$/, '')
  const headers = {
    apikey: publishableKey,
    Authorization: `Bearer ${publishableKey}`,
  }
  const now = new Date().toISOString()
  const fetchRows = async (table, params) => {
    const response = await fetch(`${baseUrl}/rest/v1/${table}?${params}`, { headers })
    if (!response.ok) {
      throw new Error(`Supabase ${table} query failed (${response.status}): ${await response.text()}`)
    }
    return response.json()
  }

  const editorialPromise = (async () => {
    const query = new URLSearchParams({
      select: 'type,slug,date,publish_at',
      status: 'eq.published',
      or: `(publish_at.is.null,publish_at.lte.${now})`,
    })
    try {
      return await fetchRows('editorial_entries', query)
    } catch (error) {
      if (!error.message.includes('publish_at')) throw error
      console.warn('Sitemap: publish_at is not present yet; querying published entries without scheduled dates.')
      return fetchRows('editorial_entries', new URLSearchParams({ select: 'type,slug,date', status: 'eq.published' }))
    }
  })()

  const projectsPromise = fetchRows('projects', new URLSearchParams({
    select: 'id,updated_at',
    published: 'eq.true',
  }))

  const [editorialResult, projectsResult] = await Promise.allSettled([editorialPromise, projectsPromise])
  const routes = []
  if (editorialResult.status === 'fulfilled') {
    routes.push(...editorialResult.value.flatMap((entry) => {
      if (!['actualites', 'articles'].includes(entry.type) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.slug)) return []
      if (entry.publish_at && Date.parse(entry.publish_at) > Date.now()) return []
      return [{ path: `/${entry.type}/${encodeURIComponent(entry.slug)}`, lastmod: entry.date }]
    }))
  } else {
    console.warn('Sitemap: unable to load Supabase editorial entries; local Markdown entries are still included.', editorialResult.reason.message)
  }
  if (projectsResult.status === 'fulfilled') {
    routes.push(...projectsResult.value.flatMap((project) => (
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.id)
        ? [{ path: `/projets/${encodeURIComponent(project.id)}`, lastmod: project.updated_at }]
        : []
    )))
  } else {
    console.warn('Sitemap: unable to load Supabase projects; static projects are still included.', projectsResult.reason.message)
  }
  return routes
}

export async function collectSitemapEntries() {
  const projectRoutes = [...physicalProjects, ...webProjects].map(({ id }) => ({ path: `/projets/${id}` }))
  const [news, articles, published] = await Promise.all([
    getMarkdownRoutes('actualites'),
    getMarkdownRoutes('articles'),
    getSupabaseRoutes(),
  ])
  return [
    ...STATIC_PATHS.map((route) => ({ path: route })),
    ...projectRoutes,
    ...news,
    ...articles,
    ...published,
  ]
}

export async function generateSitemap() {
  await loadLocalViteEnvironment()
  const entries = await collectSitemapEntries()
  const sitemap = buildSitemap(entries)
  await writeFile(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemap, 'utf8')
  console.info(`Sitemap generated with ${entries.length} source entries.`)
}

async function loadLocalViteEnvironment() {
  const localEnv = loadEnv('production', ROOT, 'VITE_')
  for (const [key, value] of Object.entries(localEnv)) {
    if (!Object.hasOwn(process.env, key)) process.env[key] = value
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.join(ROOT, 'scripts', 'generate-sitemap.js')) {
  await generateSitemap()
}
