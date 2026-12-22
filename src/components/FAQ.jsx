import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FaChevronDown } from 'react-icons/fa'
import { useSettings } from '../context/SettingsContext'

const SCHEMA_ID = 'portfolio-faq-schema'

export default function FAQ() {
  const { t } = useSettings()
  const items = t.faq.items
  const [openIndex, setOpenIndex] = useState(0)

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
      <div className="faq-list faq-accordion">
        {items.map(({ question, answer }, index) => {
          const isOpen = openIndex === index
          const contentId = `faq-panel-${index}`
          return (
            <div className={`faq-item ${isOpen ? 'is-open' : ''}`} key={question}>
              <button
                type="button"
                className="faq-question"
                aria-expanded={isOpen}
                aria-controls={contentId}
                onClick={() => setOpenIndex(isOpen ? -1 : index)}
              >
                <span>{question}</span>
                <motion.span className="faq-chevron" aria-hidden="true" animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.25 }}>
                  <FaChevronDown />
                </motion.span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={contentId}
                    className="faq-answer"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className="faq-answer-inner">
                      <p>{answer}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </section>
  )
}
