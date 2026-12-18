import { useEffect, useRef } from 'react'
import { getScrollProgress } from '../utils/scrollProgress'

export default function ScrollProgress({ label }) {
  const progressRef = useRef(null)

  useEffect(() => {
    let frameId = 0

    const updateProgress = () => {
      if (frameId) window.cancelAnimationFrame(frameId)
      frameId = window.requestAnimationFrame(() => {
        frameId = 0
        const progress = getScrollProgress(
          window.scrollY,
          window.innerHeight,
          document.documentElement.scrollHeight,
        )
        const percentage = Math.round(progress * 100)
        if (progressRef.current) {
          progressRef.current.style.transform = `scaleX(${progress})`
          progressRef.current.setAttribute('aria-valuenow', String(percentage))
        }
      })
    }

    updateProgress()
    window.addEventListener('scroll', updateProgress, { passive: true })
    window.addEventListener('resize', updateProgress, { passive: true })

    return () => {
      if (frameId) window.cancelAnimationFrame(frameId)
      window.removeEventListener('scroll', updateProgress)
      window.removeEventListener('resize', updateProgress)
    }
  }, [])

  return (
    <div
      ref={progressRef}
      className="scroll-progress"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
    />
  )
}
