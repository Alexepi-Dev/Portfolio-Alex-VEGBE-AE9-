import { certifications } from '../data/certifications'

export const SITE_URL = import.meta.env.VITE_SITE_URL?.trim().replace(/\/+$/, '') || 'https://portfolio-alex-koffi-vegbe.vercel.app'
export const DEFAULT_OG_IMAGE = `${SITE_URL}/images/og-cover.jpg`

function setMeta(selector, attribute, value) {
  let element = document.head.querySelector(selector)
  if (!element) {
    element = document.createElement('meta')
    const [key, keyValue] = selector.match(/^meta\[(.+?)="(.+)"\]$/)?.slice(1) || []
    if (key && keyValue) element.setAttribute(key, keyValue)
    document.head.appendChild(element)
  }
  element.setAttribute(attribute, value)
}

function setHreflangLink(hreflang, href) {
  let link = document.head.querySelector(`link[rel="alternate"][hreflang="${hreflang}"]`)
  if (!link) {
    link = document.createElement('link')
    link.rel = 'alternate'
    link.hreflang = hreflang
    document.head.appendChild(link)
  }
  link.href = href
}

export function setPageSeo({
  title,
  description,
  url = `${SITE_URL}/`,
  type = 'website',
  image = DEFAULT_OG_IMAGE,
  lang = 'fr',
}) {
  const ogLocale = lang === 'en' ? 'en_GB' : 'fr_FR'
  const ogAlternate = lang === 'en' ? 'fr_FR' : 'en_GB'

  document.title = title
  setMeta('meta[name="description"]', 'content', description)

  let canonical = document.head.querySelector('link[rel="canonical"]')
  if (!canonical) {
    canonical = document.createElement('link')
    canonical.rel = 'canonical'
    document.head.appendChild(canonical)
  }
  canonical.href = url

  setHreflangLink('fr', url)
  setHreflangLink('en', url)
  setHreflangLink('x-default', url)

  setMeta('meta[property="og:title"]', 'content', title)
  setMeta('meta[property="og:description"]', 'content', description)
  setMeta('meta[property="og:type"]', 'content', type)
  setMeta('meta[property="og:url"]', 'content', url)
  setMeta('meta[property="og:image"]', 'content', image)
  setMeta('meta[property="og:locale"]', 'content', ogLocale)
  setMeta('meta[property="og:locale:alternate"]', 'content', ogAlternate)
  setMeta('meta[name="twitter:card"]', 'content', 'summary_large_image')
  setMeta('meta[name="twitter:title"]', 'content', title)
  setMeta('meta[name="twitter:description"]', 'content', description)
  setMeta('meta[name="twitter:image"]', 'content', image)
}

export function setPersonStructuredData() {
  let script = document.getElementById('person-schema')
  if (!script) {
    script = document.createElement('script')
    script.id = 'person-schema'
    script.type = 'application/ld+json'
    document.head.appendChild(script)
  }
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'VEGBE Koffi Alex',
    alternateName: 'A.K. VEGBE',
    url: SITE_URL,
    image: `${SITE_URL}/images/alex.webp`,
    jobTitle: ['Concepteur technique', 'Développeur front-end', 'Juriste'],
    sameAs: [
      'https://github.com/Alexepi-Dev',
      'https://www.linkedin.com/in/alex-koffi-vegbe-a69589306',
      'https://web.facebook.com/alex.epiphane.vegbe/',
    ],
    knowsAbout: ['Modélisation 3D', 'CNC', 'Arduino', 'React', 'Design graphique', 'Propriété intellectuelle'],
    hasCredential: certifications.map((credential) => ({
      '@type': 'EducationalOccupationalCredential',
      name: credential.title,
      description: credential.description,
      credentialCategory: 'Certificate',
      dateCreated: credential.date,
      recognizedBy: {
        '@type': 'Organization',
        name: credential.issuer,
      },
      url: `${SITE_URL}/${credential.pdf}`,
    })),
  })
}

export function addGoogleVerification(token) {
  if (!token?.trim()) return
  setMeta('meta[name="google-site-verification"]', 'content', token.trim())
}

export function setRobotsMeta(content) {
  const selector = 'meta[name="robots"]'
  if (!content) {
    document.head.querySelector(selector)?.remove()
    return
  }
  setMeta(selector, 'content', content)
}
