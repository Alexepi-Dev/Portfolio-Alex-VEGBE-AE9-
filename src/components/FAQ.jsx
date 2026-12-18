import { useEffect } from 'react'
import { useSettings } from '../context/SettingsContext'

const SCHEMA_ID = 'portfolio-faq-schema'

export default function FAQ() {
  const { t } = useSettings()
  const items = t.faq.items

  useEffect(() => {
    let script = document.getElementById(SCHEMA_ID)
    if (!script) {
      script = document.createElement('script')
      script.id = SCHEMA_ID
      script.type = 'application/ld+json'
      document.head.appendChild(script)
    }
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: items.map(({ question, answer }) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    })
    return () => script.remove()
  }, [items])

  return (
    <section id="faq" className="container faq-section">
      <h2 className="section-title">{t.faq.title}</h2>
      <p className="faq-validation">{t.faq.validation}</p>
      <div className="faq-list">
        {items.map(({ question, answer }) => (
          <details key={question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
