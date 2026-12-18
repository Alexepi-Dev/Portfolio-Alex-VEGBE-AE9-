import { testimonials } from '../data/content'
import { useSettings } from '../context/SettingsContext'
import { asset } from '../utils'
import Reveal from './Reveal'

export default function Testimonials() {
  const { t, lang } = useSettings()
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
  if (!entries.length) return null

  return (
    <section id="temoignages" className="container testimonials-section">
      <Reveal as="h2" className="section-title">{t.testimonials.title}</Reveal>
      <div className="testimonials-grid">
        {entries.map((item) => {
          const author = item.author || item.name
          const photo = item.photo
          const photoUrl = photo?.startsWith('http') ? photo : photo ? asset(photo) : ''
          return (
          <blockquote key={item.id || author}>
            {photoUrl && <img className="testimonial-photo" src={photoUrl} alt={t.testimonials.photoAlt.replace('{name}', author)} loading="lazy" />}
            <div className="testimonial-rating" aria-label={t.testimonials.rating.replace('{rating}', String(item.rating))}>
              {Array.from({ length: 5 }, (_, index) => <span key={index} aria-hidden="true">{index < item.rating ? '★' : '☆'}</span>)}
            </div>
            <p>“{item[lang] || item.fr}”</p>
            <footer><strong>{author}</strong><span>{item.role}</span></footer>
          </blockquote>
          )
        })}
      </div>
    </section>
  )
}
