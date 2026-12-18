import { describe, expect, it } from 'vitest'
import { buildDailyVisitSeries } from './siteVisits'

describe('buildDailyVisitSeries', () => {
  it('fills missing dates with zero counts across the last 30 UTC days', () => {
    const series = buildDailyVisitSeries([
      { visit_date: '2026-01-31', unique_visitors: 3 },
      { visit_date: '2026-02-28', unique_visitors: 5 },
      { visit_date: '2026-03-01', unique_visitors: 8 },
    ], new Date('2026-03-01T18:00:00Z'))

    expect(series).toHaveLength(30)
    expect(series[0]).toEqual({ date: '2026-01-31', uniqueVisitors: 3 })
    expect(series[1]).toEqual({ date: '2026-02-01', uniqueVisitors: 0 })
    expect(series[28]).toEqual({ date: '2026-02-28', uniqueVisitors: 5 })
    expect(series[29]).toEqual({ date: '2026-03-01', uniqueVisitors: 8 })
  })
})
