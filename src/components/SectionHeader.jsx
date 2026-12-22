import { motion, useReducedMotion } from 'framer-motion'

/**
 * Editorial reveal: vertical mask for titles/labels when appropriate.
 * Keeps motion subtle, consistent, and reduced-motion safe.
 */
export default function SectionHeader({ label, title, left = false, as = 'h2' }) {
  const reduce = useReducedMotion()
  const align = left ? 'left' : ''
  const TitleTag = as
  const titleInitial = reduce ? false : { y: '108%', opacity: 0 }
  const titleAnimate = reduce ? {} : { y: 0, opacity: 1 }
  const fadeInitial = reduce ? false : { opacity: 0, y: 10 }
  const fadeAnimate = reduce ? {} : { opacity: 1, y: 0 }
  const ease = [0.22, 1, 0.36, 1]

  return (
    <div className={`section-header ${align}`.trim()}>
      {label && (
        <span className="eyebrow eyebrow-mask">
          <motion.span
            className="eyebrow-inner"
            initial={fadeInitial}
            whileInView={fadeAnimate}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.45, ease }}
          >
            {label}
          </motion.span>
        </span>
      )}
      <TitleTag className={`section-title ${align}`.trim()}>
        <span className="section-title-mask">
          <motion.span
            className="section-title-inner"
            initial={titleInitial}
            whileInView={titleAnimate}
            viewport={{ once: true, amount: 0.55 }}
            transition={{ duration: 0.65, ease }}
          >
            {title}
          </motion.span>
        </span>
      </TitleTag>
    </div>
  )
}
