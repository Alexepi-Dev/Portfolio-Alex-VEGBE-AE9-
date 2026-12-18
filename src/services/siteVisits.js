import { supabase } from './supabase'

const DEVICE_ID_KEY = 'portfolio-site-visit-device-id'

export function buildDailyVisitSeries(rows, today = new Date()) {
  const countsByDate = new Map(rows.map(({ visit_date, unique_visitors }) => [visit_date, unique_visitors]))
  const firstDay = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - 29))

  return Array.from({ length: 30 }, (_, index) => {
    const date = new Date(firstDay)
    date.setUTCDate(firstDay.getUTCDate() + index)
    const visitDate = date.toISOString().slice(0, 10)
    return { date: visitDate, uniqueVisitors: countsByDate.get(visitDate) || 0 }
  })
}

function getDeviceId() {
  const savedId = window.localStorage.getItem(DEVICE_ID_KEY)
  if (savedId) return savedId

  const randomBytes = window.crypto.getRandomValues(new Uint8Array(16))
  const deviceId = Array.from(randomBytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  window.localStorage.setItem(DEVICE_ID_KEY, deviceId)
  return deviceId
}

async function hashDailyDevice(deviceId, visitDate) {
  const input = new TextEncoder().encode(`${visitDate}:${deviceId}`)
  const digest = await window.crypto.subtle.digest('SHA-256', input)
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

export async function recordDailySiteVisit() {
  if (!supabase || typeof window === 'undefined') return

  const visitDate = new Date().toISOString().slice(0, 10)
  const visitorHash = await hashDailyDevice(getDeviceId(), visitDate)
  const { error } = await supabase.from('site_visits').insert({
    visit_date: visitDate,
    visitor_hash: visitorHash,
  })

  if (error && error.code !== '23505') throw error
}
