import { FaAward, FaBookOpen, FaBriefcase, FaExternalLinkAlt, FaGraduationCap } from 'react-icons/fa'
import { useSettings } from '../context/SettingsContext'
import { journey } from '../data/content'
import { certifications } from '../data/certifications'
import { asset } from '../utils'
import Reveal from './Reveal'
import SectionHeader from './SectionHeader'

const typeIcons = {
  badge: FaAward,
  diploma: FaGraduationCap,
  training: FaBookOpen,
  experience: FaBriefcase,
}

function formatJourneyDate(date, precision, lang) {
  const locale = lang === 'fr' ? 'fr-FR' : 'en-GB'
  const options = precision === 'day'
    ? { dateStyle: 'long', timeZone: 'UTC' }
    : { year: 'numeric', month: 'long', timeZone: 'UTC' }
  return new Intl.DateTimeFormat(locale, options).format(new Date(date))
}

export default function Journey() {
  const { t, lang } = useSettings()

  return (
    <section id="parcours" className="journey container">
      <SectionHeader label={t.labels.badges} title={t.journey.title} />
      <ol className="timeline">
        {journey.map((item, index) => {
          const entry = t.journey.items[item.id]
          const type = item.type || 'badge'
          const Icon = typeIcons[type] || FaAward
          const certification = certifications.find(({ id }) => id === item.certificationId)
          return (
            <Reveal key={item.id} as="li" className="timeline-item" delay={Math.min(index * 0.06, 0.3)}>
              <div className="timeline-card">
                {item.image ? (
                  <img
                    src={asset(item.image)}
                    alt=""
                    width="72"
                    height="72"
                    loading="lazy"
                    className="timeline-image"
                  />
                ) : (
                  <span className="timeline-icon" aria-hidden="true"><Icon /></span>
                )}
                <div className="timeline-body">
                  {item.date && <time dateTime={item.date}>{formatJourneyDate(item.date, item.precision, lang)}</time>}
                  <span className="timeline-type">{t.journey.types[type]}</span>
                  {item.issuer && <span className="timeline-issuer">{t.journey.issuers[item.issuer] || item.issuer}</span>}
                  <h3>{entry.title}</h3>
                  {entry.desc && <p>{entry.desc}</p>}
                  {certification && (
                    <div className="timeline-certificate-actions">
                      <a
                        className="timeline-certificate-link"
                        href={asset(certification.pdf)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {t.journey.viewCertificate} <FaExternalLinkAlt aria-hidden="true" />
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </Reveal>
          )
        })}
      </ol>
    </section>
  )
}
