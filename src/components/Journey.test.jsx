import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { SettingsProvider } from '../context/SettingsContext'
import Journey from './Journey'

class MockIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeEach(() => {
  window.IntersectionObserver = MockIntersectionObserver
  localStorage.clear()
})

afterEach(() => {
  cleanup()
  localStorage.clear()
})

describe('Journey', () => {
  it('displays 8 badges ordered from newest to oldest with FR formatted dates', () => {
    localStorage.setItem('lang', 'fr')
    render(
      <SettingsProvider>
        <Journey />
      </SettingsProvider>,
    )

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(8)

    const headings = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
    expect(headings).toEqual([
      'CCNA : Introduction to Networks',
      'HTML Essentials',
      'Using Computer and Mobile Devices',
      'Build Your Resume with AI',
      'Introduction to Modern AI',
      'IT Essentials',
      'Développement Web – Intermédiaire',
      'Développement Web – Débutant',
    ])

    const times = Array.from(document.querySelectorAll('#parcours time')).map((el) => el.textContent)
    expect(times[0]).toBe('14 septembre 2026')
    expect(times[6]).toBe('mai 2026')
    expect(times[7]).toBe('décembre 2025')
  })

  it('formats dates and badge titles in English when lang is en', () => {
    localStorage.setItem('lang', 'en')
    render(
      <SettingsProvider>
        <Journey />
      </SettingsProvider>,
    )

    expect(screen.getByRole('heading', { level: 2, name: 'My journey' })).toBeTruthy()
    const times = Array.from(document.querySelectorAll('#parcours time')).map((el) => el.textContent)
    expect(times[0]).toBe('14 September 2026')
    expect(times[6]).toBe('May 2026')
    expect(times[7]).toBe('December 2025')
  })
})
