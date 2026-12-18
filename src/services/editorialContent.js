import { isSupabaseConfigured, supabase } from './supabase'

const contentFiles = {
  actualites: import.meta.glob('../content/actualites/*.md', {
    query: '?raw',
    import: 'default',
  }),
  articles: import.meta.glob('../content/articles/*.md', {
    query: '?raw',
    import: 'default',
  }),
}

const collectionCache = new Map()

function asText(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function reportInvalidField(path, field) {
  console.error(`Invalid "${field}" value in editorial content at ${path}.`)
}

export async function parseEntry(path, source) {
  try {
    const { parse: parseYaml } = await import('yaml')
    const normalizedSource = source.replace(/^\uFEFF/, '')
    const frontMatterMatch = normalizedSource.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)
    if (!frontMatterMatch) {
      throw new Error('YAML front matter is missing.')
    }

    const attributes = parseYaml(frontMatterMatch[1]) || {}
    const body = normalizedSource.slice(frontMatterMatch[0].length)
    const title = asText(attributes.title)
    const description = asText(attributes.description)
    const dateValue = attributes.date
    const date = dateValue instanceof Date ? dateValue.toISOString() : asText(dateValue)

    if (!title || !description || !date || Number.isNaN(Date.parse(date))) {
      throw new Error('Required title, description, or valid date is missing.')
    }

    const fileName = path.split('/').pop() || ''
    const categoryValue = attributes.category
    const coverValue = attributes.cover
    const rawTags = attributes.tags
    const category = asText(categoryValue)
    const cover = asText(coverValue)
    const validCover = cover.startsWith('/') || /^https:\/\//i.test(cover)
    const tags = Array.isArray(rawTags)
      ? rawTags.map((tag) => {
        if (typeof tag !== 'string') {
          reportInvalidField(path, 'tags')
          return ''
        }
        return tag.trim()
      }).filter(Boolean)
      : []

    if (categoryValue != null && typeof categoryValue !== 'string') {
      reportInvalidField(path, 'category')
    }
    if (coverValue != null && typeof coverValue !== 'string') {
      reportInvalidField(path, 'cover')
    } else if (cover && !validCover) {
      reportInvalidField(path, 'cover')
    }
    if (rawTags != null && !Array.isArray(rawTags)) {
      reportInvalidField(path, 'tags')
    }

    return {
      slug: fileName.replace(/\.md$/i, ''),
      title,
      description,
      date,
      category,
      cover: validCover ? cover : '',
      tags,
      body: typeof body === 'string' ? body.trim() : '',
    }
  } catch (error) {
    console.error(`Unable to load editorial content from ${path}.`, error)
    return null
  }
}

export function loadEditorialCollection(type, lang = 'fr') {
  const cacheKey = `${type}:${lang}`
  if (collectionCache.has(cacheKey)) {
    return collectionCache.get(cacheKey)
  }

  const loaders = Object.entries(contentFiles[type] || {})
  if (!loaders.length) {
    const emptyPromise = Promise.resolve([])
    collectionCache.set(cacheKey, emptyPromise)
    return emptyPromise
  }

  const promise = Promise.all(
    loaders.map(async ([path, loadRaw]) => {
      const source = await loadRaw()
      return parseEntry(path, source)
    }),
  ).then(async (legacyEntries) => {
    const entriesBySlug = new Map(legacyEntries.filter(Boolean).map((entry) => [entry.slug, entry]))

    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('editorial_entries')
        .select('*')
        .eq('type', type)
        .eq('status', 'published')

      if (error) throw error
      for (const entry of data) {
        if (entry.publish_at && Date.parse(entry.publish_at) > Date.now()) continue
        entriesBySlug.set(entry.slug, {
          ...entry,
          title: (lang === 'en' && entry.title_en) || entry.title,
          description: (lang === 'en' && entry.description_en) || entry.description,
          body: (lang === 'en' && entry.body_en) || entry.body,
        })
      }
    }

    return [...entriesBySlug.values()].sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
  })

  collectionCache.set(cacheKey, promise)
  return promise
}

export async function hasEditorialPublications(lang = 'fr') {
  const [news, articles] = await Promise.all([
    loadEditorialCollection('actualites', lang),
    loadEditorialCollection('articles', lang),
  ])
  return news.length > 0 || articles.length > 0
}

export function findRelatedEntries(entries, currentEntry) {
  return entries
    .filter((entry) => entry.slug !== currentEntry.slug)
    .sort((a, b) => {
      const aMatches = currentEntry.category && a.category === currentEntry.category
      const bMatches = currentEntry.category && b.category === currentEntry.category
      return Number(bMatches) - Number(aMatches) || Date.parse(b.date) - Date.parse(a.date)
    })
    .slice(0, 3)
}
