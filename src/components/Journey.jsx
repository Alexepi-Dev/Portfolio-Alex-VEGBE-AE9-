import { useSettings } from '../context/SettingsContext'
import { journey } from '../data/content'
import { asset } from '../utils'
import Reveal from './Reveal'
import SectionHeader from './SectionHeader'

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
      <SectionHeader title={t.journey.title} />
      <ol className="timeline">
        {journey.map((item, index) => {
          const entry = t.journey.items[item.id]
          return (
            <Reveal key={item.id} as="li" className="timeline-item" delay={Math.min(index * 0.06, 0.3)}>
              <div className="timeline-card">
                <img
                  src={asset(item.image)}
                  alt=""
                  width="72"
                  height="72"
                  loading="lazy"
                  className="timeline-image"
                />
                <div className="timeline-body">
                  <time dateTime={item.date}>{formatJourneyDate(item.date, item.precision, lang)}</time>
                  <span className="timeline-type">{t.journey.issuers[item.issuer]}</span>
                  <h3>{entry.title}</h3>
                  <p>{entry.desc}</p>
                </div>
              </div>
            </Reveal>
          )
        })}
      </ol>
    </section>
  )
}
