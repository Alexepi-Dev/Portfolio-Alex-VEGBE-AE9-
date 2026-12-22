import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import { loadEnv } from 'vite'
import { physicalProjects, webProjects } from '../src/data/content.js'

const ROOT = process.cwd()
const PUBLIC_DIR = path.join(ROOT, 'public')
const DEFAULT_SITE_URL = 'https://alexvegbe.vercel.app'
const STATIC_PATHS = [
  '/',
  '/projets',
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

async function getSupabaseRoutes() {
  const projectUrl = process.env.VITE_SUPABASE_URL?.trim()
  const publishableKey = process.env.VITE_SUPABASE_ANON_KEY?.trim()
  if (!projectUrl || !publishableKey) return []

  const baseUrl = projectUrl.replace(/\/+$/, '')
  const headers = {
    apikey: publishableKey,
    Authorization: `Bearer ${publishableKey}`,
  }
  const fetchRows = async (table, params) => {
    const response = await fetch(`${baseUrl}/rest/v1/${table}?${params}`, { headers })
    if (!response.ok) {
      throw new Error(`Supabase ${table} query failed (${response.status}): ${await response.text()}`)
    }
    return response.json()
  }

  try {
    const projects = await fetchRows('projects', new URLSearchParams({
      select: 'id,updated_at',
      published: 'eq.true',
    }))
    return projects.flatMap((project) => (
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.id)
        ? [{ path: `/projets/${encodeURIComponent(project.id)}`, lastmod: project.updated_at }]
        : []
    ))
  } catch (error) {
    console.warn('Sitemap: unable to load Supabase projects; static projects are still included.', error.message)
    return []
  }
}

export async function collectSitemapEntries() {
  const projectRoutes = [...physicalProjects, ...webProjects].map(({ id }) => ({ path: `/projets/${id}` }))
  const publishedProjects = await getSupabaseRoutes()
  return [
    ...STATIC_PATHS.map((route) => ({ path: route })),
    ...projectRoutes,
    ...publishedProjects,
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
