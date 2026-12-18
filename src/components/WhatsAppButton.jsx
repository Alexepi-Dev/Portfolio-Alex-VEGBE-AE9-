import { FaWhatsapp } from 'react-icons/fa'
import { useSettings } from '../context/SettingsContext'
import { trackEvent } from '../services/tracker'

export default function WhatsAppButton() {
  const { t, siteSettings } = useSettings()
  if (!/^https:\/\/wa\.me\/\d{8,15}$/.test(siteSettings.whatsapp)) return null

  return (
    <a className="whatsapp-float" href={siteSettings.whatsapp} target="_blank" rel="noopener noreferrer" aria-label={t.contact.directWhatsapp} onClick={() => trackEvent('whatsapp_click')}>
      <FaWhatsapp aria-hidden="true" />
    </a>
  )
}
