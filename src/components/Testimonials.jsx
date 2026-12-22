import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa'
import { testimonials } from '../data/content'
import { useSettings } from '../context/SettingsContext'
import { asset } from '../utils'
import Reveal from './Reveal'

export default function Testimonials() {
  const { t, lang } = useSettings()
  const [index, setIndex] = useState(0)
  const entries = testimonials.filter((item) =>
    Boolean(
      (item.author || item.name)
      && item.role
      && item.fr
      && item.en
      && Number.isInteger(item.rating)
      && item.rating >= 1
      && item.rating <= 5,
    ),
  )

  useEffect(() => { setIndex(0) }, [entries.length, lang])

  if (!entries.length) return null

  const safeIndex = Math.min(index, entries.length - 1)
  const current = entries[safeIndex]
  const author = current.author || current.name
  const photo = current.photo
  const photoUrl = photo?.startsWith('http') ? photo : photo ? asset(photo) : ''
  const canSlide = entries.length > 1

  const go = (dir) => setIndex((prev) => (prev + dir + entries.length) % entries.length)

  return (
    <section id="temoignages" className="container testimonials-section">
      <Reveal as="h2" className="section-title">{t.testimonials.title}</Reveal>
      <div className="testimonials-carousel">
        <div className="testimonials-viewport">
          <AnimatePresence mode="wait" initial={false}>
            <motion.blockquote
              key={current.id || author}
              className="testimonial-slide"
              initial={{ opacity: 0, x: 36 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -36 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            >
              {photoUrl && <img className="testimonial-photo" src={photoUrl} alt={t.testimonials.photoAlt.replace('{name}', author)} loading="lazy" />}
              <div className="testimonial-rating" aria-label={t.testimonials.rating.replace('{rating}', String(current.rating))}>
                {Array.from({ length: 5 }, (_, i) => <span key={i} aria-hidden="true">{i < current.rating ? '★' : '☆'}</span>)}
              </div>
              <p>“{current[lang] || current.fr}”</p>
              <footer><strong>{author}</strong><span>{current.role}</span></footer>
            </motion.blockquote>
          </AnimatePresence>
        </div>

        {canSlide && (
          <div className="testimonials-controls">
            <button type="button" className="testimonial-nav" onClick={() => go(-1)} aria-label={lang === 'fr' ? 'Témoignage précédent' : 'Previous testimonial'}>
              <FaChevronLeft aria-hidden="true" />
            </button>
            <div className="testimonial-dots" aria-label={lang === 'fr' ? 'Position' : 'Position'}>
              {entries.map((entry, i) => (
                <button
                  key={entry.id || i}
                  type="button"
                  className={`testimonial-dot ${i === safeIndex ? 'is-active' : ''}`}
                  aria-label={`${lang === 'fr' ? 'Témoignage' : 'Testimonial'} ${i + 1}`}
                  aria-pressed={i === safeIndex}
                  onClick={() => setIndex(i)}
                />
              ))}
            </div>
            <button type="button" className="testimonial-nav" onClick={() => go(1)} aria-label={lang === 'fr' ? 'Témoignage suivant' : 'Next testimonial'}>
              <FaChevronRight aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
