import { describe, expect, it } from 'vitest'
import { calculateLoan, validateLoanInputs } from './loan'

describe('loan calculator', () => {
  it('validates positive capital, non-negative rate, and positive term', () => {
    expect(validateLoanInputs({ capital: '200000', rate: '3.5', years: '20' })).toEqual({
      valid: true,
      errors: {},
      values: { capital: 200000, rate: 3.5, years: 20 },
    })

    const invalid = validateLoanInputs({ capital: '0', rate: '-1', years: '' })
    expect(invalid.valid).toBe(false)
    expect(invalid.errors).toEqual({
      capital: 'errCapital',
      rate: 'errRate',
      years: 'errYears',
    })
  })

  it('calculates monthly payment, total cost, and interest for a positive rate', () => {
    const res = calculateLoan({ capital: 200000, rate: 3.5, years: 20 })
    expect(res.monthly).toBeCloseTo(1159.92, 2)
    expect(res.total).toBeCloseTo(278380.66, 2)
    expect(res.interest).toBeCloseTo(78380.66, 2)
  })

  it('calculates exact zero-interest division when rate is 0', () => {
    const res = calculateLoan({ capital: 120000, rate: 0, years: 10 })
    expect(res.monthly).toBeCloseTo(1000, 6)
    expect(res.total).toBeCloseTo(120000, 6)
    expect(res.interest).toBeCloseTo(0, 6)
  })
})
