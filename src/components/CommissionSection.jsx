import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { FaArrowRight, FaBolt, FaCube, FaMicrochip, FaLaptopCode } from 'react-icons/fa'
import { useSettings } from '../context/SettingsContext'
import { offerDetails } from '../data/content'
import Reveal from './Reveal'

const offerIcons = { signage: FaBolt, object: FaCube, prototype: FaMicrochip, website: FaLaptopCode }

export default function CommissionSection() {
  const { t } = useSettings()

  return (
    <section id="commander" className="container commission-section">
      <Reveal className="section-header"><span className="eyebrow">{t.orders.eyebrow}</span></Reveal>
      <Reveal as="h2" className="section-title">{t.orders.title}</Reveal>
      <Reveal as="p" className="section-lead" delay={0.05}>{t.orders.subtitle}</Reveal>
      <div className="commission-grid">
        {offerDetails.map((offer, index) => {
          const Icon = offerIcons[offer.id]
          const labels = t.orders.offers[offer.id]
          const details = [
            [t.orders.details.price, offer.price],
            [t.orders.details.delivery, offer.delivery],
            [t.orders.details.mode, offer.orderMode],
          ].filter(([, value]) => value)
          return (
            <motion.article
              className="commission-card"
              key={offer.id}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: index * 0.07 }}
            >
              <span className="commission-icon"><Icon aria-hidden="true" /></span>
              <h3>{labels.title}</h3>
              <p>{labels.desc}</p>
              {details.length > 0 && (
                <dl>{details.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
              )}
              <Link className="btn-link" to="/?subject=quote#contact">
                {t.orders.request} <FaArrowRight aria-hidden="true" />
              </Link>
            </motion.article>
          )
        })}
      </div>
    </section>
  )
}
