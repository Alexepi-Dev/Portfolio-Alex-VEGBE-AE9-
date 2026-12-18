import { describe, expect, it } from 'vitest'
import { certifications } from './certifications'

describe('certifications data', () => {
  it('keeps complete entries ordered from newest to oldest', () => {
    expect(certifications.every((item) => item.title && item.issuer && item.description && item.pdf)).toBe(true)
    expect(certifications.map(({ date }) => date)).toEqual(['2026-12-18', '2026-02-27'])
    expect(certifications[1].durationMinutes).toBe(155)
  })
})
