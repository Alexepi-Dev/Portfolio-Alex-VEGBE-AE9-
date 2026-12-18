import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import DOMPurify from 'dompurify'
import { marked } from 'marked'
import { useSettings } from '../context/SettingsContext'
import { findRelatedEntries, loadEditorialCollection } from '../services/editorialContent'
import { DEFAULT_OG_IMAGE, setPageSeo, SITE_URL } from '../services/seo'

function formatDate(date, lang) {
  return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(date))
}

function EntryCard({ entry, type, lang, labels }) {
  return (
    <article className="editorial-card">
      {entry.cover && (
        <Link to={`/${type}/${entry.slug}`} className="editorial-card-image">
          <img src={entry.cover} alt="" width="1400" height="788" loading="lazy" />
        </Link>
      )}
      <div className="editorial-card-content">
        <time dateTime={entry.date}>{formatDate(entry.date, lang)}</time>
        {entry.category && <span className="editorial-category">{entry.category}</span>}
        <h2><Link to={`/${type}/${entry.slug}`}>{entry.title}</Link></h2>
        <p>{entry.description}</p>
        <Link className="editorial-read-more" to={`/${type}/${entry.slug}`}>
          {labels.readMore}
        </Link>
      </div>
    </article>
  )
}

export default function EditorialPage({ type }) {
  const { t, lang } = useSettings()
  const { slug } = useParams()
  const labels = t.editorial
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    loadEditorialCollection(type, lang)
      .then((items) => {
        if (!active) return
        setEntries(items)
        setLoadError(false)
        setLoading(false)
      })
      .catch((error) => {
        console.error(`Unable to load the ${type} collection.`, error)
        if (!active) return
        setLoadError(true)
        setLoading(false)
      })
    return () => { active = false }
  }, [lang, type])

  const entry = slug ? entries.find((item) => item.slug === slug) : null
  const collectionLabel = type === 'actualites' ? labels.news : labels.articles
  const sanitizedBody = useMemo(
    () => DOMPurify.sanitize(marked.parse(entry?.body ?? '', { async: false })),
    [entry?.body],
  )

  useEffect(() => {
    if (loading) return undefined
    const previousTitle = document.title
    const descriptionMeta = document.querySelector('meta[name="description"]')
    const previousDescription = descriptionMeta?.content
    const pageTitle = entry ? entry.title : collectionLabel
    const pageDescription = entry
      ? entry.description
      : type === 'actualites' ? labels.newsDescription : labels.articlesDescription

    const seoTitle = `${pageTitle} | VEGBE Koffi Alex`
    const canonicalUrl = `${SITE_URL}/${type}${slug ? `/${slug}` : ''}`
    const seoImage = entry?.cover?.startsWith('/')
      ? `${SITE_URL}${entry.cover}`
      : entry?.cover || DEFAULT_OG_IMAGE
    setPageSeo({ title: seoTitle, description: pageDescription, url: canonicalUrl, image: seoImage, type: entry ? 'article' : 'website', lang })

    return () => {
      document.title = previousTitle
      if (descriptionMeta && previousDescription !== undefined) {
        descriptionMeta.content = previousDescription
      }
    }
  }, [collectionLabel, entry, labels.articlesDescription, labels.newsDescription, lang, loading, slug, type])

  if (loading) {
    return (
      <main id="main-content" tabIndex={-1} className="editorial-page container" role="status" aria-live="polite">
        <p className="editorial-empty">{labels.loading}</p>
      </main>
    )
  }

  if (loadError) {
    return (
      <main id="main-content" tabIndex={-1} className="editorial-page container">
        <p className="editorial-empty" role="alert">
          {lang === 'fr' ? 'Impossible de charger ce contenu pour le moment.' : 'Unable to load this content right now.'}
        </p>
      </main>
    )
  }

  if (slug && !entry) {
    return (
      <main id="main-content" tabIndex={-1} className="editorial-page container">
        <h1>{labels.notFound}</h1>
        <Link className="editorial-back" to={`/${type}`}>{labels.backToList}</Link>
      </main>
    )
  }

  if (!slug) {
    return (
      <main id="main-content" tabIndex={-1} className="editorial-page container">
        <header className="editorial-page-header">
          <h1>{collectionLabel}</h1>
          <p className="section-lead">
            {type === 'actualites' ? labels.newsDescription : labels.articlesDescription}
          </p>
        </header>
        {entries.length ? (
          <div className="editorial-grid">
            {entries.map((item) => (
              <EntryCard
                key={item.slug}
                entry={item}
                type={type}
                lang={lang}
                labels={labels}
              />
            ))}
          </div>
        ) : (
          <p className="editorial-empty">
            {type === 'actualites' ? labels.emptyNews : labels.emptyArticles}
          </p>
        )}
      </main>
    )
  }

  const relatedEntries = findRelatedEntries(entries, entry)

  return (
    <main id="main-content" tabIndex={-1} className="editorial-page editorial-detail container">
      <Link className="editorial-back" to={`/${type}`}>{labels.backToList}</Link>
      <article>
        <header className="editorial-detail-header">
          <h1>{entry.title}</h1>
          <p className="editorial-meta">
            <span>{labels.publishedOn} </span>
            <time dateTime={entry.date}>{formatDate(entry.date, lang)}</time>
            {entry.category && <span className="editorial-category">{entry.category}</span>}
          </p>
          <p className="editorial-description">{entry.description}</p>
          {entry.tags.length > 0 && (
            <ul className="editorial-tags" aria-label={labels.tags}>
              {entry.tags.map((tag) => <li key={tag}>{tag}</li>)}
            </ul>
          )}
          {entry.cover && (
            <img className="editorial-cover" src={entry.cover} alt={entry.title} width="1400" height="788" />
          )}
        </header>
        <div className="editorial-body" dangerouslySetInnerHTML={{ __html: sanitizedBody }} />
      </article>
      {relatedEntries.length > 0 && (
        <aside className="editorial-related">
          <h2>{labels.related}</h2>
          <div className="editorial-grid">
            {relatedEntries.map((item) => (
              <EntryCard
                key={item.slug}
                entry={item}
                type={type}
                lang={lang}
                labels={labels}
              />
            ))}
          </div>
        </aside>
      )}
    </main>
  )
}
