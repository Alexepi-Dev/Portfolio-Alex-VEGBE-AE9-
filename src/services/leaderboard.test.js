import { describe, expect, it } from 'vitest'
import { isValidGameScore, MAX_GAME_SCORE, saveLeaderboardScore } from './leaderboard'

describe('leaderboard score validation', () => {
  it('accepts integer scores within [0, MAX_GAME_SCORE]', () => {
    expect(isValidGameScore(0)).toBe(true)
    expect(isValidGameScore(150)).toBe(true)
    expect(isValidGameScore(MAX_GAME_SCORE)).toBe(true)
  })

  it('rejects negative, over-limit, non-integer, and non-numeric scores', () => {
    expect(isValidGameScore(-1)).toBe(false)
    expect(isValidGameScore(MAX_GAME_SCORE + 1)).toBe(false)
    expect(isValidGameScore(12.5)).toBe(false)
    expect(isValidGameScore(Number.NaN)).toBe(false)
    expect(isValidGameScore(Number.POSITIVE_INFINITY)).toBe(false)
    expect(isValidGameScore('100')).toBe(false)
    expect(isValidGameScore(null)).toBe(false)
  })

  it('rejects invalid submissions before calling Supabase', async () => {
    await expect(saveLeaderboardScore({ name: '   ', score: 10, language: 'fr' })).rejects.toThrow('Invalid player name.')
    await expect(saveLeaderboardScore({ name: 'A'.repeat(25), score: 10, language: 'fr' })).rejects.toThrow('Invalid player name.')
    await expect(saveLeaderboardScore({ name: 'Alex', score: MAX_GAME_SCORE + 1, language: 'fr' })).rejects.toThrow('Invalid game score.')
    await expect(saveLeaderboardScore({ name: 'Alex', score: 50, language: 'es' })).rejects.toThrow('Invalid game language.')
  })
})
