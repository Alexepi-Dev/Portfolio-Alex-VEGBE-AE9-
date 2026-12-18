import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

const plausibleDomain = import.meta.env.VITE_PLAUSIBLE_DOMAIN?.trim()
const umamiScriptUrl = import.meta.env.VITE_UMAMI_SCRIPT_URL?.trim()
const umamiWebsiteId = import.meta.env.VITE_UMAMI_WEBSITE_ID?.trim()

function isHttpsUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password
  } catch {
    return false
  }
}

function trackPageView() {
  if (umamiScriptUrl && umamiWebsiteId) {
    window.umami?.track()
  } else {
    window.plausible?.('pageview', { u: window.location.href })
  }
}

export default function Analytics() {
  const { pathname, search } = useLocation()
  const lastPage = useRef('')

  useEffect(() => {
    const hasUmami = Boolean(umamiScriptUrl && umamiWebsiteId)
    const hasPartialUmami = Boolean(umamiScriptUrl) !== Boolean(umamiWebsiteId)
    if (hasPartialUmami) {
      console.error('Umami analytics requires both VITE_UMAMI_SCRIPT_URL and VITE_UMAMI_WEBSITE_ID.')
    }
    if (hasUmami && plausibleDomain) {
      console.error('Configure either Plausible or Umami, not both.')
      return undefined
    }
    if (!hasUmami && !plausibleDomain) return undefined

    const script = document.createElement('script')
    script.async = true
    script.defer = true
    if (hasUmami) {
      if (!isHttpsUrl(umamiScriptUrl)) {
        console.error('Umami analytics requires a valid HTTPS script URL.')
        return undefined
      }
      script.src = umamiScriptUrl
      script.dataset.websiteId = umamiWebsiteId
      script.dataset.autoTrack = 'false'
    } else {
      if (!/^[a-z0-9.-]+$/i.test(plausibleDomain)) {
        console.error('Plausible analytics requires a valid domain name.')
        return undefined
      }
      script.src = 'https://plausible.io/js/script.manual.js'
      script.dataset.domain = plausibleDomain
    }

    script.dataset.portfolioAnalytics = 'true'
    script.addEventListener('load', () => {
      script.dataset.loaded = 'true'
      trackPageView()
    }, { once: true })
    let idleCallback
    let timeout
    const appendScript = () => {
      const existing = document.querySelector('script[data-portfolio-analytics="true"]')
      if (!existing) {
        document.head.appendChild(script)
      } else if (existing.dataset.loaded === 'true') {
        trackPageView()
      }
    }
    if (typeof window.requestIdleCallback === 'function') {
      idleCallback = window.requestIdleCallback(appendScript, { timeout: 3000 })
    } else {
      timeout = window.setTimeout(appendScript, 1500)
    }
    return () => {
      if (idleCallback !== undefined && typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idleCallback)
      window.clearTimeout(timeout)
    }
  }, [])

  useEffect(() => {
    const currentPage = `${pathname}${search}`
    if (!lastPage.current) {
      lastPage.current = currentPage
      return
    }
    if (lastPage.current === currentPage) return
    lastPage.current = currentPage
    if (document.querySelector('script[data-portfolio-analytics="true"][data-loaded="true"]')) trackPageView()
  }, [pathname, search])

  return null
}
