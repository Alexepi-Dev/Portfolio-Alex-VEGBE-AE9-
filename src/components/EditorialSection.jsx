import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSettings } from '../context/SettingsContext'
import { loadEditorialCollection } from '../services/editorialContent'
import SectionHeader from './SectionHeader'

function formatDate(date, lang) {
  return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(date))
}

export default function EditorialSection() {
  const { t, lang } = useSettings()
  const [entries, setEntries] = useState([])

  useEffect(() => {
    let active = true
    Promise.all([
      loadEditorialCollection('actualites', lang),
      loadEditorialCollection('articles', lang),
    ])
      .then(([news, articles]) => {
        const publications = [
          ...news.map((entry) => ({ ...entry, type: 'actualites' })),
          ...articles.map((entry) => ({ ...entry, type: 'articles' })),
        ].sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
        if (active) setEntries(publications.slice(0, 3))
      })
      .catch((error) => console.error('Unable to load the publications section.', error))
    return () => { active = false }
  }, [lang])

  if (!entries.length) {
    return null
  }

  return (
    <section id="publications" className="editorial-section container">
      <SectionHeader title={t.editorial.publications} />
      <div className="editorial-grid">
        {entries.map((entry) => (
          <article className="editorial-card" key={entry.slug}>
            {entry.cover && (
              <Link to={`/${entry.type}/${entry.slug}`} className="editorial-card-image">
                <img src={entry.cover} alt="" width="1400" height="788" loading="lazy" />
              </Link>
            )}
            <div className="editorial-card-content">
              <span className="editorial-category">
                {entry.type === 'actualites' ? t.editorial.news : t.editorial.articles}
              </span>
              <time dateTime={entry.date}>{formatDate(entry.date, lang)}</time>
              <h3><Link to={`/${entry.type}/${entry.slug}`}>{entry.title}</Link></h3>
              <p>{entry.description}</p>
              <Link className="editorial-read-more" to={`/${entry.type}/${entry.slug}`}>
                {t.editorial.readMore}
              </Link>
            </div>
          </article>
        ))}
      </div>
      <div className="editorial-actions">
        <Link className="btn-link" to="/actualites">{t.editorial.moreNews}</Link>
        <Link className="btn-link btn-ghost" to="/articles">{t.editorial.moreArticles}</Link>
      </div>
    </section>
  )
}
