import { motion, useMotionValue, useSpring } from 'framer-motion'
import { useRef } from 'react'

export default function Magnetic({ children, className = '', strength = 0.35, as = 'div' }) {
  const ref = useRef(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, { stiffness: 220, damping: 18, mass: 0.2 })
  const springY = useSpring(y, { stiffness: 220, damping: 18, mass: 0.2 })
  const Tag = motion[as] || motion.div

  const canMagnet = () => {
    if (typeof window === 'undefined') return false
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return false
    if (window.matchMedia?.('(pointer: coarse)')?.matches) return false
    return true
  }

  const handleMove = (event) => {
    if (!canMagnet() || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const offsetX = event.clientX - (rect.left + rect.width / 2)
    const offsetY = event.clientY - (rect.top + rect.height / 2)
    x.set(offsetX * strength)
    y.set(offsetY * strength)
  }

  const reset = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <Tag
      ref={ref}
      className={className}
      style={{ x: springX, y: springY, display: 'inline-flex' }}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      onPointerCancel={reset}
      onBlur={reset}
    >
      {children}
    </Tag>
  )
}
