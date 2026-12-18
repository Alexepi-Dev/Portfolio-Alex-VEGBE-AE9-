import { beforeEach, describe, expect, it } from 'vitest'
import {
  detectBrowser,
  detectDevice,
  detectTrafficSource,
  getSessionId,
  isLikelyBot,
  isTrackingExcluded,
  TRACKING_EXCLUDE_KEY,
} from './tracker'

describe('visit tracker helpers', () => {
  beforeEach(() => {
    sessionStorage.clear()
    localStorage.clear()
  })

  it('creates one session id per browser tab session', () => {
    const firstId = getSessionId()
    expect(firstId).toMatch(/^[0-9a-f-]{36}$/i)
    expect(getSessionId()).toBe(firstId)
    expect(sessionStorage.getItem('portfolio-analytics-session-id')).toBe(firstId)
  })

  it('classifies known traffic sources and maps unknown ones to other', () => {
    expect(detectTrafficSource('', '')).toBe('direct')
    expect(detectTrafficSource('', '?utm_source=linkedin')).toBe('linkedin')
    expect(detectTrafficSource('https://web.whatsapp.com/', '')).toBe('whatsapp')
    expect(detectTrafficSource('https://www.google.com/', '')).toBe('google')
    expect(detectTrafficSource('', '?utm_source=unknown')).toBe('autre')
  })

  it('detects mobile, tablet, browser and obvious bots', () => {
    expect(detectDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)')).toBe('mobile')
    expect(detectDevice('Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)')).toBe('tablet')
    expect(detectDevice('Mozilla/5.0 (Linux; Android 13; SM-X700)')).toBe('tablet')
    expect(detectDevice('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe('desktop')
    expect(detectBrowser('Mozilla/5.0 Chrome/124.0.0.0 Safari/537.36')).toBe('Chrome')
    expect(isLikelyBot('Googlebot/2.1')).toBe(true)
    expect(isLikelyBot('Mozilla/5.0', true)).toBe(true)
  })

  it('honors the local tracking exclusion flag', () => {
    expect(isTrackingExcluded()).toBe(false)
    localStorage.setItem(TRACKING_EXCLUDE_KEY, 'true')
    expect(isTrackingExcluded()).toBe(true)
  })
})
