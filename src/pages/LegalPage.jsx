import { useEffect } from 'react'
import { useSettings } from '../context/SettingsContext'
import { setPageSeo, SITE_URL } from '../services/seo'

export default function LegalPage({ type }) {
  const { t, lang } = useSettings()
  const isPrivacy = type === 'privacy'
  const title = isPrivacy ? t.legal.privacyTitle : t.legal.noticeTitle
  const paragraphs = isPrivacy ? t.legal.privacy : t.legal.notice

  useEffect(() => {
    const previousTitle = document.title
    setPageSeo({
      title: `${title} | VEGBE Koffi Alex`,
      description: t.legal.validation,
      url: `${SITE_URL}/${isPrivacy ? 'confidentialite' : 'mentions-legales'}`,
      lang,
    })
    return () => { document.title = previousTitle }
  }, [isPrivacy, lang, t.legal.validation, title])

  return (
    <main id="main-content" tabIndex={-1} className="legal-page editorial-page container">
      <header className="editorial-page-header">
        <h1>{title}</h1>
        <p className="legal-warning" role="note">{t.legal.validation}</p>
      </header>
      <div className="legal-copy">
        {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </div>
    </main>
  )
}
