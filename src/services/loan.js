export function validateLoanInputs({ capital, rate, years }) {
  const parsedCapital = parseFloat(capital)
  const parsedRate = parseFloat(rate)
  const parsedYears = parseFloat(years)

  const errors = {}
  if (!Number.isFinite(parsedCapital) || parsedCapital <= 0) errors.capital = 'errCapital'
  if (!Number.isFinite(parsedRate) || parsedRate < 0) errors.rate = 'errRate'
  if (!Number.isFinite(parsedYears) || parsedYears <= 0) errors.years = 'errYears'

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    values: { capital: parsedCapital, rate: parsedRate, years: parsedYears },
  }
}

export function calculateLoan({ capital, rate, years }) {
  const r = rate / 100 / 12
  const n = Math.round(years * 12)
  const monthly = r === 0 ? capital / n : (capital * r * (1 + r) ** n) / ((1 + r) ** n - 1)
  const total = monthly * n
  return { monthly, total, interest: total - capital }
}
