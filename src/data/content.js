// Données non traduites : images, icônes, niveaux, dates, liens.

// Passez à false pour afficher « Actuellement indisponible » à la place du badge de disponibilité.
export const AVAILABLE = true

export const physicalProjects = [
  { id: 'pendentif', status: 'done', image: 'images/pendentif.webp', width: 900, height: 983, tech: ['cad', 'cadDrafting'] },
  { id: 'organiseur', status: 'done', image: 'images/organiseur.webp', width: 720, height: 1280, tech: ['cad', 'product'] },
  { id: 'veilleuse', status: 'done', image: 'images/veilleuse.webp', width: 900, height: 675, tech: ['cnc', 'lamp', 'design'] },
  { id: 'enseigneFortnite', status: 'done', image: 'images/enseigne-fortnite.jpg', width: 1151, height: 768, tech: ['cad', 'electronics', 'design'] },
  { id: 'enseigneFreeWifi', status: 'done', image: 'images/enseigne-free-wifi.jpg', width: 1000, height: 750, tech: ['cad', 'electronics', 'design'] },
]

export const webProjects = [
  { id: 'lettres', status: 'done', route: '/lettres-mysteres', image: 'images/lettres-mysteres-logo-v2.webp', width: 900, height: 900 },
  { id: 'pret', status: 'done', route: '/calculateur-pret', image: 'images/calculateur-pret-logo.webp', width: 1024, height: 559 },
]

export const services = ['businessLaw', 'digitalLaw', 'legalDesign', 'cad', 'cnc', 'arduino', 'web']

// Niveaux disponibles : 'mastered' | 'project' | 'practical'
export const skillGroups = [
  { key: 'engineering', items: [['cad', 'mastered'], ['cnc', 'project'], ['arduino', 'project'], ['electronics', 'practical']] },
  { key: 'digital', items: [['graphics', 'project'], ['html', 'mastered'], ['js', 'project'], ['uiux', 'project']] },
  { key: 'legal', items: [['businessLaw', 'project'], ['digitalLaw', 'mastered'], ['legalDesign', 'practical']] },
]

// Parcours (du plus récent au plus ancien). precision: 'day' | 'month'
export const journey = [
  { id: 'ccnaItn', date: '2026-09-14', precision: 'day', issuer: 'cisco', image: 'images/badges/badge-cisco-ccna-itn.webp' },
  { id: 'htmlEssentials', date: '2026-07-25', precision: 'day', issuer: 'cisco', image: 'images/badges/badge-cisco-html-essentials.webp' },
  { id: 'computerMobile', date: '2026-06-29', precision: 'day', issuer: 'cisco', image: 'images/badges/badge-cisco-computer-mobile.webp' },
  // À VÉRIFIER
  { id: 'resumeAi', date: '2026-06-29', precision: 'day', issuer: 'cisco', image: 'images/badges/badge-cisco-resume-ai.webp' },
  { id: 'modernAi', date: '2026-05-28', precision: 'day', issuer: 'cisco', image: 'images/badges/badge-cisco-modern-ai.webp' },
  { id: 'itEssentials', date: '2026-05-16', precision: 'day', issuer: 'cisco', image: 'images/badges/badge-cisco-it-essentials.webp' },
  { id: 'dclicWebInter', date: '2026-05-01', precision: 'month', issuer: 'dclic', image: 'images/badges/badge-dclic-web-intermediaire.webp' },
  { id: 'dclicWebDebutant', date: '2025-12-01', precision: 'month', issuer: 'dclic', image: 'images/badges/badge-dclic-web-debutant.webp' },
]

export const FORMSPREE_URL = 'https://formspree.io/f/mjggldav'

// Déposez votre CV à cet emplacement : public/documents/cv.pdf
export const CV_PATH = 'documents/cv.pdf'

// Renseignez votre e-mail et/ou lien WhatsApp (ex. 'https://wa.me/22890000000') pour les afficher dans Contact.
export const directContact = {
  email: '',
  whatsapp: '',
}

export const socials = [
  { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/alex-koffi-vegbe-a69589306' },
  { id: 'github', label: 'GitHub — Alexepi-Dev (A.K. VEGBE)', href: 'https://github.com/Alexepi-Dev' },
  { id: 'facebook', label: 'Facebook', href: 'https://web.facebook.com/alex.epiphane.vegbe/' },
]
