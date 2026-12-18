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
  it('displays the dated badges and supplied education entries in French', () => {
    localStorage.setItem('lang', 'fr')
    render(
      <SettingsProvider>
        <Journey />
      </SettingsProvider>,
    )

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(13)

    const headings = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
    expect(headings).toEqual([
      'Les fondamentaux du leadership',
      'Cisco Networking Academy Learn-A-Thon 2026',
      'CCNA : Introduction to Networks',
      'Diplôme de droit',
      'HTML Essentials',
      'Using Computer and Mobile Devices',
      'Build Your Resume with AI',
      'Introduction to Modern AI',
      'IT Essentials',
      'Développement Web – Intermédiaire',
      'Sûreté et sécurité personnelles',
      'Développement Web – Débutant',
      'Création d’objets et environnement numérique',
    ])

    const times = Array.from(document.querySelectorAll('#parcours time')).map((el) => el.textContent)
    expect(times).toHaveLength(12)
    expect(times[0]).toBe('18 décembre 2026')
    expect(times[1]).toBe('17 décembre 2026')
    expect(times[2]).toBe('14 septembre 2026')
    expect(times[3]).toBe('septembre 2026')
    expect(times[4]).toBe('25 juillet 2026')
    expect(times[9]).toBe('mai 2026')
    expect(times[10]).toBe('27 février 2026')
    expect(times[11]).toBe('décembre 2025')
    const certificateLink = screen.getAllByRole('link', { name: 'Voir le certificat' })[0]
    expect(certificateLink.getAttribute('href')).toBe('/certificates/leadership-fondamentaux.pdf')
    expect(certificateLink.getAttribute('target')).toBe('_blank')
    expect(certificateLink.getAttribute('rel')).toBe('noopener noreferrer')
    expect(document.querySelector('img[src="/images/badges/badge-disasterready-fondamentaux-leadership.png"]')).toBeTruthy()
    expect(document.querySelector('img[src="/images/badges/badge-disasterready-surete-securite.png"]')).toBeTruthy()
    expect(screen.queryByText('Durée: 2 h 35 min')).toBeNull()
    expect(screen.getAllByRole('link', { name: /Voir le certificat/ })).toHaveLength(2)
  }, 15000)

  it('formats dates and badge titles in English when lang is en', () => {
    localStorage.setItem('lang', 'en')
    render(
      <SettingsProvider>
        <Journey />
      </SettingsProvider>,
    )

    expect(screen.getByRole('heading', { level: 2, name: 'My journey' })).toBeTruthy()
    expect(screen.getByRole('heading', { level: 3, name: 'Leadership Fundamentals' })).toBeTruthy()
    expect(screen.getByRole('heading', { level: 3, name: 'Personal Safety and Security' })).toBeTruthy()
    expect(screen.queryByText('Duration: 2 hr 35 min')).toBeNull()
    expect(screen.getByRole('heading', { level: 3, name: 'Cisco Networking Academy Learn-A-Thon 2026' })).toBeTruthy()
    expect(screen.getByRole('heading', { level: 3, name: 'Object creation and digital environment' })).toBeTruthy()
    expect(screen.getByRole('heading', { level: 3, name: 'Law degree' })).toBeTruthy()
    const times = Array.from(document.querySelectorAll('#parcours time')).map((el) => el.textContent)
    expect(times).toHaveLength(12)
    expect(times[0]).toBe('18 December 2026')
    expect(times[1]).toBe('17 December 2026')
    expect(times[2]).toBe('14 September 2026')
    expect(times[3]).toBe('September 2026')
    expect(times[4]).toBe('25 July 2026')
    expect(times[9]).toBe('May 2026')
    expect(times[10]).toBe('27 February 2026')
    expect(times[11]).toBe('December 2025')
  })
})
