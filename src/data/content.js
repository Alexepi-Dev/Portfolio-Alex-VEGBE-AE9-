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
// Ajoutez ici votre formation et vos expériences : { id, date, precision, type: 'badge'|'project', image? }
// puis les textes correspondants dans i18n/fr.js et en.js (journey.items.<id>).
export const journey = [
  { id: 'portfolio', date: '2026-10-01', precision: 'month', type: 'project' },
  { id: 'attestationFormation', date: '2026-07-15', precision: 'day', type: 'certificate', image: 'images/badge-developpement-web.png', document: 'documents/attestation-formation.pdf' },
  { id: 'appliquerIa', date: '2026-06-29', precision: 'day', type: 'badge', image: 'images/badge-appliquer-ia.webp' },
  { id: 'outils', date: '2026-06-29', precision: 'day', type: 'badge', image: 'images/badge-outils.webp' },
  { id: 'iaModerne', date: '2026-05-28', precision: 'day', type: 'badge', image: 'images/badge-ia-moderne.webp' },
  { id: 'itEssentials', date: '2026-05-16', precision: 'day', type: 'badge', image: 'images/badge-it-essentials.webp' },
  { id: 'certificatMarketingDigital', date: '2026-05-01', precision: 'month', type: 'certificate', document: 'documents/certificat-marketing-digital.pdf' },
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
