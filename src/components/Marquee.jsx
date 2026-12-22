import { useEffect, useState } from 'react'
import { FaPause, FaPlay } from 'react-icons/fa'
import { useSettings } from '../context/SettingsContext'

// Bandeau défilant réutilisable (la 2e copie est masquée aux lecteurs d'écran)
export default function Marquee({ items, label, variant = 'default', className = '', showToggle = true }) {
  const { t } = useSettings()
  const entries = items || t.marquee
  const ariaLabel = label || t.marqueeLabel
  const [paused, setPaused] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches),
  )

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!mq) return undefined
    const onChange = () => setReducedMotion(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const row = (hidden) => (
    <ul className="marquee-row" aria-hidden={hidden || undefined}>
      {entries.map((w) => <li key={`${hidden ? 'dup' : 'main'}-${w}`}>{w}</li>)}
    </ul>
  )

  return (
    <div
      className={`marquee marquee-${variant} ${paused || reducedMotion ? 'is-paused' : ''} ${className}`.trim()}
      role="region"
      aria-label={ariaLabel}
    >
      <div className="marquee-viewport">
        <div className="marquee-track">{row(false)}{row(true)}</div>
      </div>
      {showToggle && !reducedMotion && (
        <button
          type="button"
          className="marquee-toggle"
          aria-pressed={paused}
          aria-label={paused ? t.marqueePlay : t.marqueePause}
          title={paused ? t.marqueePlay : t.marqueePause}
          onClick={() => setPaused((prev) => !prev)}
        >
          {paused ? <FaPlay aria-hidden="true" /> : <FaPause aria-hidden="true" />}
        </button>
      )}
    </div>
  )
}
