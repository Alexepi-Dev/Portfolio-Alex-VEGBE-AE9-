// Données non traduites : images, icônes, niveaux, dates, liens.

// Passez à false pour afficher « Actuellement indisponible » à la place du badge de disponibilité.
export const AVAILABLE = true

export const physicalProjects = [
  { id: 'pendentif', status: 'done', image: 'images/pendentif.webp', width: 900, height: 983, demo: '', github: '', tech: ['cad', 'cadDrafting'], gallery: ['images/pendentif.webp'], details: { related: ['organiseur', 'veilleuse'] } },
  { id: 'organiseur', status: 'done', image: 'images/organiseur.webp', width: 720, height: 1280, demo: '', github: '', tech: ['cad', 'product'], gallery: ['images/organiseur.webp'], details: { related: ['pendentif', 'enseigneFreeWifi'] } },
  { id: 'veilleuse', status: 'done', image: 'images/veilleuse.webp', width: 900, height: 675, demo: '', github: '', tech: ['cnc', 'lamp', 'design'], gallery: ['images/veilleuse.webp'], details: { related: ['enseigneFortnite', 'pendentif'] } },
  { id: 'enseigneFortnite', status: 'done', image: 'images/enseigne-fortnite.webp', width: 1151, height: 768, demo: '', github: '', tech: ['cad', 'electronics', 'design'], gallery: ['images/enseigne-fortnite.webp'], details: { related: ['enseigneFreeWifi', 'veilleuse'] } },
  { id: 'enseigneFreeWifi', status: 'done', image: 'images/enseigne-free-wifi.jpg', width: 1000, height: 750, demo: '', github: '', tech: ['cad', 'electronics', 'design'], gallery: ['images/enseigne-free-wifi.jpg'], details: { related: ['enseigneFortnite', 'organiseur'] } },
  { id: 'vigileo', status: 'wip', image: 'images/project-placeholder.svg', width: 1200, height: 675, demo: '', github: '', tech: ['electronics', 'arduino'], gallery: ['images/project-placeholder.svg'], details: { related: ['enseigneFortnite', 'enseigneFreeWifi'] } },
]

export const webProjects = [
  { id: 'lettres', status: 'done', route: '/lettres-mysteres', image: 'images/lettres-mysteres-logo-v2.webp', width: 900, height: 900, demo: '', github: '', tech: ['react', 'javascript'], gallery: ['images/lettres-mysteres-logo-v2.webp'], details: { related: ['pret', 'vigileo'] } },
  { id: 'pret', status: 'done', route: '/calculateur-pret', image: 'images/calculateur-pret-logo.webp', width: 1024, height: 559, demo: '', github: '', tech: ['react', 'javascript'], gallery: ['images/calculateur-pret-logo.webp'], details: { related: ['lettres', 'vigileo'] } },
]

export const siteStats = { experienceYears: 1, clients: 3 }

export const services = ['businessLaw', 'digitalLaw', 'legalDesign', 'cad', 'cnc', 'arduino', 'web']

// Tarifs et modalités à renseigner par le propriétaire; les champs vides restent masqués.
export const offerDetails = [
  { id: 'signage', price: '', delivery: '', orderMode: '' },
  { id: 'object', price: '', delivery: '', orderMode: '' },
  { id: 'prototype', price: '', delivery: '', orderMode: '' },
  { id: 'website', price: '', delivery: '', orderMode: '' },
]

export const testimonials = []

// Niveaux disponibles : 'mastered' | 'project' | 'practical'
export const skillGroups = [
  { key: 'engineering', items: [['cad', 'mastered'], ['cnc', 'project'], ['arduino', 'project'], ['electronics', 'practical']] },
  { key: 'digital', items: [['graphics', 'project'], ['html', 'mastered'], ['js', 'project'], ['uiux', 'project']] },
  { key: 'legal', items: [['businessLaw', 'project'], ['digitalLaw', 'mastered'], ['legalDesign', 'practical']] },
]

// Parcours (du plus récent au plus ancien). precision: 'day' | 'month'
export const journey = [
  { id: 'leadershipFundamentals', type: 'training', date: '2026-12-18', precision: 'day', issuer: 'disasterReady', image: 'images/badges/badge-disasterready-fondamentaux-leadership.png', certificationId: 'leadership-fondamentaux' },
  { id: 'learnAThon2026', date: '2026-12-17', precision: 'day', issuer: 'cisco', image: 'images/badges/cisco-networking-academy-learn-a-thon-2026.png' },
  { id: 'ccnaItn', date: '2026-09-14', precision: 'day', issuer: 'cisco', image: 'images/badges/badge-cisco-ccna-itn.webp' },
  { id: 'lawDegree', type: 'diploma', date: '2026-09-01', precision: 'month', issuer: 'karaUniversity' },
  { id: 'htmlEssentials', date: '2026-07-25', precision: 'day', issuer: 'cisco', image: 'images/badges/badge-cisco-html-essentials.webp' },
  { id: 'computerMobile', date: '2026-06-29', precision: 'day', issuer: 'cisco', image: 'images/badges/badge-cisco-computer-mobile.webp' },
  { id: 'resumeAi', date: '2026-06-29', precision: 'day', issuer: 'cisco', image: 'images/badges/badge-cisco-resume-ai.webp' },
  { id: 'modernAi', date: '2026-05-28', precision: 'day', issuer: 'cisco', image: 'images/badges/badge-cisco-modern-ai.webp' },
  { id: 'itEssentials', date: '2026-05-16', precision: 'day', issuer: 'cisco', image: 'images/badges/badge-cisco-it-essentials.webp' },
  { id: 'dclicWebInter', date: '2026-05-01', precision: 'month', issuer: 'dclic', image: 'images/badges/badge-dclic-web-intermediaire.webp' },
  { id: 'personalSafety', type: 'training', date: '2026-02-27', precision: 'day', issuer: 'disasterReadySaveChildren', image: 'images/badges/badge-disasterready-surete-securite.png', certificationId: 'surete-securite-personnelles' },
  { id: 'dclicWebDebutant', date: '2025-12-01', precision: 'month', issuer: 'dclic', image: 'images/badges/badge-dclic-web-debutant.webp' },
  { id: 'digitalObjectsTraining', type: 'training' },
]

export const FORMSPREE_URL = 'https://formspree.io/f/mjggldav'

// À RENSEIGNER quand le CV existe dans public/documents/cv.pdf.
export const CV_PATH = ''

// À RENSEIGNER avec vos coordonnées réelles.
export const directContact = {
  email: 'alexvegbe@gmail.com',
  phone: '+228 92597664',
  whatsapp: '',
  location: 'Kara, Togo',
}

export const socials = [
  { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/alex-koffi-vegbe-a69589306' },
  { id: 'github', label: 'GitHub — Alexepi-Dev (A.K. VEGBE)', href: 'https://github.com/Alexepi-Dev' },
  { id: 'facebook', label: 'Facebook', href: 'https://web.facebook.com/alex.epiphane.vegbe/' },
]

export const siteSettingsFallback = {
  available: AVAILABLE,
  email: directContact.email,
  phone: directContact.phone,
  whatsapp: directContact.whatsapp,
  location: directContact.location,
  cvPath: CV_PATH,
  cvUrl: CV_PATH,
  socials: Object.fromEntries(socials.map(({ id, href }) => [id, href])),
}
