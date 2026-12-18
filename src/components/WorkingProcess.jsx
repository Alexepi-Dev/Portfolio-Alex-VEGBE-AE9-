import { useSettings } from '../context/SettingsContext'
import Reveal from './Reveal'

export default function WorkingProcess() {
  const { t } = useSettings()

  return (
    <section id="methode" className="container process-section" aria-labelledby="process-title">
      <Reveal as="h2" className="section-title" id="process-title">{t.process.title}</Reveal>
      <ol className="process-list">
        {t.process.steps.map((step, index) => (
          <Reveal as="li" key={step.title} delay={index * 0.07}>
            <span className="process-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            <h3>{step.title}</h3>
            <p>{step.desc}</p>
          </Reveal>
        ))}
      </ol>
    </section>
  )
}
