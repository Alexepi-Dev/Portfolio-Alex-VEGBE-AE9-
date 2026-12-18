import { describe, expect, it } from 'vitest'
import { getScrollProgress } from '../utils/scrollProgress'

describe('getScrollProgress', () => {
  it('returns the scroll percentage and clamps it to the page bounds', () => {
    expect(getScrollProgress(500, 500, 1500)).toBe(0.5)
    expect(getScrollProgress(-20, 500, 1500)).toBe(0)
    expect(getScrollProgress(1200, 500, 1500)).toBe(1)
  })

  it('returns zero when the page does not scroll', () => {
    expect(getScrollProgress(0, 800, 800)).toBe(0)
  })
})
