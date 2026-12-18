import { describe, expect, it } from 'vitest'
import { buildVisitsCsv, formatDuration, getAnalyticsDateRange, percentChange, sumBy } from './visitAnalytics'

describe('visit analytics helpers', () => {
  it('builds current and previous windows for preset and custom ranges', () => {
    expect(getAnalyticsDateRange('7d', '', '', new Date('2026-12-18T12:00:00Z'))).toEqual({
      start: '2026-12-12',
      end: '2026-12-18',
      previousStart: '2026-12-05',
      previousEnd: '2026-12-11',
    })
    expect(getAnalyticsDateRange('custom', '2026-11-01', '2026-11-03')).toEqual({
      start: '2026-11-01',
      end: '2026-11-03',
      previousStart: '2026-10-29',
      previousEnd: '2026-10-31',
    })
  })

  it('rejects reversed date ranges and handles undefined comparisons', () => {
    expect(() => getAnalyticsDateRange('custom', '2026-12-18', '2026-12-01')).toThrow()
    expect(percentChange(10, 5)).toBe(100)
    expect(percentChange(5, 0)).toBeNull()
  })

  it('aggregates chart rows and escapes spreadsheet formulas in CSV', () => {
    expect(sumBy([{ source: 'direct', page_views: 2 }, { source: 'direct', page_views: 3 }], 'source'))
      .toEqual([{ name: 'direct', value: 5 }])
    expect(buildVisitsCsv([{ page: '=1+1', duration_seconds: 4 }])).toContain(`"'=1+1"`)
    expect(formatDuration(65)).toBe('1 min 5 s')
  })
})
