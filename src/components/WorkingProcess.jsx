import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useSettings } from '../context/SettingsContext'

gsap.registerPlugin(ScrollTrigger)

export default function WorkingProcess() {
  const { t } = useSettings()
  const ref = useRef(null)

  useLayoutEffect(() => {
    const root = ref.current
    if (!root) return undefined
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    if (reduce) return undefined

    const ctx = gsap.context(() => {
      const line = root.querySelector('.process-track-line-fill')
      const steps = Array.from(root.querySelectorAll('.process-step'))
      const numbers = Array.from(root.querySelectorAll('.process-number'))

      gsap.set(line, { scaleX: 0, transformOrigin: 'left center' })
      gsap.set(steps, { opacity: 0, y: 28 })
      gsap.set(numbers, { scale: 0.7, opacity: 0.4 })

      gsap.to(line, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: root,
          start: 'top 78%',
          end: 'bottom 45%',
          scrub: 0.35,
        },
      })

      steps.forEach((step, index) => {
        gsap.to(step, {
          opacity: 1,
          y: 0,
          duration: 0.7,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: step,
            start: 'top 82%',
            once: true,
          },
        })
        gsap.to(numbers[index], {
          scale: 1,
          opacity: 1,
          duration: 0.45,
          ease: 'back.out(1.8)',
          scrollTrigger: {
            trigger: step,
            start: 'top 82%',
            once: true,
          },
        })
      })
    }, root)

    return () => ctx.revert()
  }, [t.process.steps])

  return (
    <section id="methode" ref={ref} className="container process-section" aria-labelledby="process-title">
      <h2 className="section-title process-title" id="process-title">{t.process.title}</h2>
      <div className="process-track">
        <span className="process-track-line" aria-hidden="true" />
        <span className="process-track-line-fill process-track-line" aria-hidden="true" />
        <ol className="process-list">
          {t.process.steps.map((step, index) => (
            <li className="process-step" key={step.title}>
              <span className="process-number" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3>{step.title}</h3>
              <p>{step.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
