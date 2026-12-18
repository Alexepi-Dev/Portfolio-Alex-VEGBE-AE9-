import { siteSettingsFallback } from '../data/content'

function safeHttpsUrl(value) {
  if (typeof value !== 'string') return ''
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : ''
  } catch {
    return ''
  }
}

function safePhone(value) {
  if (typeof value !== 'string') return ''
  const phone = value.trim()
  return /^\+?[0-9][0-9\s().-]{5,28}$/.test(phone) ? phone : ''
}

function safeCvUrl(value) {
  return safeHttpsUrl(value) || (
    typeof value === 'string' && value.startsWith('/') && !value.startsWith('//')
      ? value
      : ''
  )
}

export function mapSiteSettings(data = {}) {
  const cvUrl = safeCvUrl(data.cvUrl || data.cv_path)
  return {
    available: data.availability ?? data.available ?? siteSettingsFallback.available,
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email || '') ? data.email : '',
    phone: safePhone(data.phone),
    whatsapp: safeHttpsUrl(data.whatsapp),
    location: typeof data.location === 'string' ? data.location.trim() : '',
    cvPath: cvUrl,
    cvUrl,
    socials: Object.fromEntries(
      Object.entries({ ...siteSettingsFallback.socials, ...(data.socials || {}) })
        .map(([key, value]) => [key, safeHttpsUrl(value)]),
    ),
  }
}
