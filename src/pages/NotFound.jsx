import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useSettings } from '../context/SettingsContext'
import { setPageSeo, setRobotsMeta, SITE_URL } from '../services/seo'

export default function NotFound() {
  const { t, lang } = useSettings()

  useEffect(() => {
    const previousTitle = document.title
    setPageSeo({
      title: `${t.notFound.title} | VEGBE Koffi Alex`,
      description: t.notFound.description,
      url: `${SITE_URL}/404`,
      lang,
    })
    setRobotsMeta('noindex,nofollow')
    return () => {
      document.title = previousTitle
      setRobotsMeta(null)
    }
  }, [lang, t.notFound])

  return (
    <main id="main-content" tabIndex={-1} className="not-found-page container">
      <span className="admin-eyebrow">404</span>
      <h1>{t.notFound.title}</h1>
      <p>{t.notFound.description}</p>
      <div className="not-found-actions">
        <Link className="btn" to="/">{t.notFound.home}</Link>
        <Link className="btn btn-ghost" to="/#projets">{t.notFound.projects}</Link>
      </div>
    </main>
  )
}
