const DAY_MS = 24 * 60 * 60 * 1000

function toUtcDate(value) {
  const date = value instanceof Date ? new Date(value) : new Date(`${value}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) throw new Error('Invalid analytics date.')
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
}

function dateKey(date) {
  return date.toISOString().slice(0, 10)
}

function shiftDate(value, days) {
  const date = toUtcDate(value)
  date.setUTCDate(date.getUTCDate() + days)
  return date
}

export function getAnalyticsDateRange(preset, customStart, customEnd, now = new Date()) {
  const endDate = toUtcDate(customEnd || now)
  const end = dateKey(endDate)
  let start

  if (preset === 'custom') {
    start = dateKey(toUtcDate(customStart || end))
  } else {
    const days = preset === '7d' ? 7 : preset === '12m' ? 365 : 30
    start = dateKey(shiftDate(endDate, -(days - 1)))
  }

  const startDate = toUtcDate(start)
  if (startDate > endDate) throw new Error('The start date must be before the end date.')
  const rangeDays = Math.floor((endDate.getTime() - startDate.getTime()) / DAY_MS) + 1
  const previousEnd = shiftDate(startDate, -1)
  const previousStart = shiftDate(previousEnd, -(rangeDays - 1))

  return {
    start,
    end,
    previousStart: dateKey(previousStart),
    previousEnd: dateKey(previousEnd),
  }
}

export function percentChange(current, previous) {
  if (!Number.isFinite(current) || !Number.isFinite(previous) || previous === 0) return null
  return ((current - previous) / Math.abs(previous)) * 100
}

export function sumBy(rows, key, valueKey = 'page_views') {
  const totals = new Map()
  for (const row of rows) {
    const name = row[key] || 'Unknown'
    totals.set(name, (totals.get(name) || 0) + Number(row[valueKey] || 0))
  }
  return Array.from(totals, ([name, value]) => ({ name, value }))
    .sort((left, right) => right.value - left.value)
}

export function formatDuration(seconds, locale = 'fr-FR') {
  const total = Math.max(0, Math.floor(Number(seconds) || 0))
  const minutes = Math.floor(total / 60)
  const remainder = total % 60
  return minutes
    ? `${minutes} min ${remainder} s`
    : new Intl.NumberFormat(locale, { style: 'unit', unit: 'second', unitDisplay: 'short' }).format(remainder)
}

function escapeCsvValue(value) {
  const text = value == null ? '' : String(value)
  const safeText = /^[\s]*[=+\-@]/.test(text) ? `'${text}` : text
  return `"${safeText.replace(/"/g, '""')}"`
}

export function buildVisitsCsv(rows) {
  const columns = [
    ['created_at', 'created_at'],
    ['page', 'page'],
    ['source', 'source'],
    ['device', 'device'],
    ['browser', 'browser'],
    ['country', 'country'],
    ['city', 'city'],
    ['duration_seconds', 'duration_seconds'],
  ]
  return [
    columns.map(([, heading]) => escapeCsvValue(heading)).join(','),
    ...rows.map((row) => columns.map(([key]) => escapeCsvValue(row[key])).join(',')),
  ].join('\r\n')
}
