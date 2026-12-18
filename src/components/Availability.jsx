import { useSettings } from '../context/SettingsContext'

// Pastille de disponibilité (point animé)
export default function Availability() {
  const { t, siteSettings } = useSettings()
  const available = siteSettings.available
  return (
    <span className={`availability ${available ? 'on' : 'off'}`} role="status">
      <span className="dot" aria-hidden="true" />
      {available ? t.availability.label : t.availability.off}
    </span>
  )
}
