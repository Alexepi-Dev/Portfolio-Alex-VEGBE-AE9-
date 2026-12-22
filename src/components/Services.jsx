import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { FaBalanceScale, FaCube, FaCogs, FaCode, FaFileContract, FaMicrochip, FaShieldAlt } from 'react-icons/fa'
import { useSettings } from '../context/SettingsContext'
import { services } from '../data/content'
import SectionHeader from './SectionHeader'

const icons = {
  cad: FaCube,
  cnc: FaCogs,
  arduino: FaMicrochip,
  web: FaCode,
  businessLaw: FaBalanceScale,
  digitalLaw: FaShieldAlt,
  legalDesign: FaFileContract,
}

const container = { hidden: {}, show: { transition: { staggerChildren: 0.09 } } }
const card = {
  hidden: { opacity: 0, y: 34, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
}

function ServiceTechnicalMark({ reduce }) {
  const draw = (delay) => reduce ? {} : {
    initial: { pathLength: 0, opacity: 0 },
    whileInView: { pathLength: 1, opacity: 0.9 },
    viewport: { once: true, amount: 0.5 },
    transition: { duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] },
  }
  return (
    <svg className="service-tech-mark" viewBox="0 0 120 120" aria-hidden="true">
      <motion.circle cx="60" cy="60" r="34" fill="none" stroke="currentColor" strokeWidth="0.8" {...draw(0.1)} />
      <motion.circle cx="60" cy="60" r="22" fill="none" stroke="currentColor" strokeWidth="0.6" strokeDasharray="2 3" {...draw(0.2)} />
      <motion.line x1="18" y1="60" x2="102" y2="60" stroke="currentColor" strokeWidth="0.6" {...draw(0.15)} />
      <motion.line x1="60" y1="18" x2="60" y2="102" stroke="currentColor" strokeWidth="0.6" {...draw(0.18)} />
      <motion.path d="M24 30 L24 24 L30 24" fill="none" stroke="currentColor" strokeWidth="0.9" {...draw(0.25)} />
      <motion.path d="M90 24 L96 24 L96 30" fill="none" stroke="currentColor" strokeWidth="0.9" {...draw(0.28)} />
      <motion.path d="M24 90 L24 96 L30 96" fill="none" stroke="currentColor" strokeWidth="0.9" {...draw(0.31)} />
      <motion.path d="M90 96 L96 96 L96 90" fill="none" stroke="currentColor" strokeWidth="0.9" {...draw(0.34)} />
    </svg>
  )
}

function ServiceCard({ Icon, text }) {
  const reduce = useReducedMotion()
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [2, -2]), { stiffness: 180, damping: 20 })
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-2.5, 2.5]), { stiffness: 180, damping: 20 })
  const glow = useTransform([mx, my], ([x, y]) => `radial-gradient(280px circle at ${(x + 0.5) * 100}% ${(y + 0.5) * 100}%, color-mix(in srgb, var(--primary) 14%, transparent), transparent 62%)`)

  const handleMove = (event) => {
    if (reduce || (typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)')?.matches)) return
    const rect = event.currentTarget.getBoundingClientRect()
    mx.set((event.clientX - rect.left) / rect.width - 0.5)
    my.set((event.clientY - rect.top) / rect.height - 0.5)
  }
  const reset = () => { mx.set(0); my.set(0) }

  return (
    <motion.article
      className="service-card service-card-3d"
      variants={card}
      whileHover={reduce ? undefined : { y: -4 }}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      onPointerCancel={reset}
      style={reduce ? undefined : { rotateX, rotateY, transformPerspective: 900 }}
    >
      <motion.span className="service-card-glow" aria-hidden="true" style={reduce ? undefined : { background: glow }} />
      <ServiceTechnicalMark reduce={reduce} />
      <motion.span className="service-icon" whileHover={reduce ? undefined : { y: -2, scale: 1.04 }} transition={{ duration: 0.25 }}>
        <Icon aria-hidden="true" />
      </motion.span>
      <h3>{text.title}</h3>
      <motion.p
        initial={reduce ? false : { opacity: 0, y: 8 }}
        whileInView={reduce ? {} : { opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.7 }}
        transition={{ duration: 0.45, delay: 0.18, ease: 'easeOut' }}
      >
        {text.desc}
      </motion.p>
      {text.details && (
        <ul className="service-details">
          {text.details.map((detail) => <li key={detail}>{detail}</li>)}
        </ul>
      )}
    </motion.article>
  )
}

export default function Services() {
  const { t } = useSettings()
  return (
    <section id="services" className="container">
      <SectionHeader label={t.labels.services} title={t.services.title} />
      <motion.div className="services-grid" variants={container} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.15 }}>
        {services.map((key) => {
          const Icon = icons[key]
          const txt = t.services.items[key]
          return <ServiceCard key={key} Icon={Icon} text={txt} />
        })}
      </motion.div>
    </section>
  )
}
