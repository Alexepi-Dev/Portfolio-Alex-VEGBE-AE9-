import { isSupabaseConfigured } from './supabase'

const SESSION_ID_KEY = 'portfolio-analytics-session-id'
const EXCLUDE_KEY = 'portfolio-analytics-exclude'
const GEO_TIMEOUT_MS = 1800
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL?.trim().replace(/\/+$/, '')
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()
const allowedEvents = new Set([
  'cv_download',
  'contact_click',
  'whatsapp_click',
  'email_click',
  'project_click',
  'form_submit',
])

let memorySessionId = ''
let geoPromise
let trackingAllowed = false

const botPattern = /bot|crawler|spider|crawling|headless|preview|monitor|uptime|lighthouse|pagespeed|facebookexternalhit|whatsapp/i
const tabletPattern = /ipad|tablet|kindle|silk|playbook/i
const mobilePattern = /mobile|iphone|ipod/i

function createUuid() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

export function getSessionId() {
  if (memorySessionId) return memorySessionId
  try {
    const storedId = window.sessionStorage.getItem(SESSION_ID_KEY)
    if (storedId) {
      memorySessionId = storedId
      return storedId
    }
    memorySessionId = createUuid()
    window.sessionStorage.setItem(SESSION_ID_KEY, memorySessionId)
  } catch {
    memorySessionId = createUuid()
  }
  return memorySessionId
}

export function isLikelyBot(userAgent = '', webdriver = false) {
  return webdriver || botPattern.test(userAgent)
}

export function detectDevice(userAgent = '', mobileHint = false, tabletHint = false) {
  if (tabletHint || tabletPattern.test(userAgent)) return 'tablet'
  if (mobileHint || mobilePattern.test(userAgent)) return 'mobile'
  if (/android/i.test(userAgent)) return 'tablet'
  return 'desktop'
}

export function detectBrowser(userAgent = '') {
  if (/edg(e|a|ios)?\//i.test(userAgent)) return 'Edge'
  if (/opr\//i.test(userAgent)) return 'Opera'
  if (/firefox|fxios/i.test(userAgent)) return 'Firefox'
  if (/chrome|chromium|crios/i.test(userAgent)) return 'Chrome'
  if (/safari\//i.test(userAgent)) return 'Safari'
  return 'Unknown'
}

export function detectTrafficSource(referrer = '', search = '') {
  const utmSource = new URLSearchParams(search).get('utm_source')?.trim().toLowerCase()
  const sourceValue = utmSource || referrer
  if (!sourceValue) return 'direct'
  if (/linkedin/i.test(sourceValue)) return 'linkedin'
  if (/whatsapp|wa\.me/i.test(sourceValue)) return 'whatsapp'
  if (/google/i.test(sourceValue)) return 'google'
  if (utmSource === 'direct') return 'direct'
  return 'autre'
}

export function isTrackingExcluded() {
  if (typeof window === 'undefined') return true
  try {
    return window.localStorage.getItem(EXCLUDE_KEY) === 'true'
  } catch {
    return false
  }
}

function canSendTracking() {
  return typeof window !== 'undefined' &&
    isSupabaseConfigured &&
    !['/administration', '/ae9'].includes(window.location.pathname) &&
    trackingAllowed &&
    !isTrackingExcluded() &&
    !isLikelyBot(navigator.userAgent, navigator.webdriver)
}

export function setTrackingAllowed(allowed) {
  trackingAllowed = Boolean(allowed)
}

function sendRestRequest(path, payload, keepalive = false) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return Promise.resolve(false)

  return window.fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify(payload),
    keepalive,
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
  }).then((response) => {
    if (!response.ok) {
      console.warn(`Analytics request failed (${response.status}): ${path}`)
      return false
    }
    return true
  }).catch((error) => {
    console.warn(`Analytics request failed: ${path}`, error)
    return false
  })
}

function getGeoLocation() {
  if (geoPromise) return geoPromise
  geoPromise = (async () => {
    const controller = new AbortController()
    const timeoutId = window.setTimeout(() => controller.abort(), GEO_TIMEOUT_MS)
    try {
      const response = await window.fetch('https://ipapi.co/json/', {
        signal: controller.signal,
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
      })
      if (!response.ok) return { country: '', city: '' }
      const result = await response.json()
      return {
        country: typeof result.country_name === 'string' ? result.country_name.slice(0, 100) : '',
        city: typeof result.city === 'string' ? result.city.slice(0, 100) : '',
      }
    } catch {
      return { country: '', city: '' }
    } finally {
      window.clearTimeout(timeoutId)
    }
  })()
  return geoPromise
}

function sendVisitUpdate(visit, isFinal) {
  if (!canSendTracking()) return Promise.resolve(false)
  const activeMilliseconds = visit.visibleSince === null
    ? visit.elapsedMilliseconds
    : visit.elapsedMilliseconds + Math.max(0, performance.now() - visit.visibleSince)
  const durationSeconds = Math.min(86400, Math.max(0, Math.floor(activeMilliseconds / 1000)))
  const payload = {
    p_visit_id: visit.id,
    p_session_id: visit.sessionId,
    p_duration_seconds: durationSeconds,
    p_is_final: Boolean(isFinal),
    p_country: visit.country,
    p_city: visit.city,
  }
  return visit.insertRequest.then((inserted) => (
    inserted && canSendTracking()
      ? sendRestRequest('rpc/finish_visit', payload, true)
      : false
  ))
}

export function refreshVisit(visit) {
  if (!visit || visit.finalized) return
  void sendVisitUpdate(visit, false)
}

export function beginVisit(page, location = window.location) {
  if (!canSendTracking()) return null

  const userAgent = navigator.userAgent || ''
  const visit = {
    id: createUuid(),
    sessionId: getSessionId(),
    page: String(page || '/').slice(0, 512),
    elapsedMilliseconds: 0,
    visibleSince: document.visibilityState === 'hidden' ? null : performance.now(),
    country: '',
    city: '',
    finalized: false,
  }
  let referrer
  try {
    referrer = document.referrer ? new URL(document.referrer).origin : ''
  } catch {
    referrer = ''
  }

  visit.insertRequest = sendRestRequest('visits', {
    id: visit.id,
    session_id: visit.sessionId,
    page: visit.page.startsWith('/') ? visit.page : '/',
    referrer: referrer.slice(0, 253),
    source: detectTrafficSource(document.referrer, location.search),
    device: detectDevice(
      userAgent,
      navigator.userAgentData?.mobile,
      /macintosh/i.test(userAgent) && navigator.maxTouchPoints > 1,
    ),
    browser: detectBrowser(userAgent),
    country: '',
    city: '',
    duration_seconds: 0,
  }, true)

  void getGeoLocation().then((geo) => {
    visit.country = geo.country
    visit.city = geo.city
    void sendVisitUpdate(visit, false)
  })

  return visit
}

export function setVisitVisibility(visit, isVisible) {
  if (!visit || visit.finalized) return
  if (isVisible) {
    if (visit.visibleSince === null) visit.visibleSince = performance.now()
    return
  }
  if (visit.visibleSince !== null) {
    visit.elapsedMilliseconds += Math.max(0, performance.now() - visit.visibleSince)
    visit.visibleSince = null
    void sendVisitUpdate(visit, false)
  }
}

export function finishVisit(visit) {
  if (!visit || visit.finalized) return
  if (visit.visibleSince !== null) {
    visit.elapsedMilliseconds += Math.max(0, performance.now() - visit.visibleSince)
    visit.visibleSince = null
  }
  visit.finalized = true
  void sendVisitUpdate(visit, true)
}

export function trackEvent(name, label = '') {
  if (!canSendTracking()) return
  if (!allowedEvents.has(name)) return

  void sendRestRequest('events', {
    id: createUuid(),
    session_id: getSessionId(),
    name,
    label: typeof label === 'string' ? label.trim().slice(0, 180) : '',
  }, true)
}

export const TRACKING_EXCLUDE_KEY = EXCLUDE_KEY
