import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { SettingsProvider } from '../context/SettingsContext'
import { loadEditorialCollection } from '../services/editorialContent'
import EditorialSection from './EditorialSection'

vi.mock('../services/editorialContent', () => ({
  loadEditorialCollection: vi.fn(),
}))

class MockIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeEach(() => {
  window.IntersectionObserver = MockIntersectionObserver
  localStorage.clear()
  localStorage.setItem('lang', 'fr')
  vi.mocked(loadEditorialCollection).mockImplementation(async (type) => (
    type === 'actualites'
      ? [{ slug: 'news-mid', title: 'Actualité récente', date: '2026-06-02', description: 'Résumé actualité.' }]
      : [
        { slug: 'article-new', title: 'Article récent', date: '2026-06-03', description: 'Résumé article.' },
        { slug: 'article-old', title: 'Article ancien', date: '2026-05-30', description: 'Résumé article ancien.' },
        { slug: 'article-older', title: 'Article plus ancien', date: '2026-05-20', description: 'Résumé à exclure.' },
      ]
  ))
})

afterEach(() => {
  cleanup()
  localStorage.clear()
  vi.clearAllMocks()
})

describe('EditorialSection', () => {
  it('shows the three most recent news and articles with links to their own routes', async () => {
    render(
      <MemoryRouter>
        <SettingsProvider>
          <EditorialSection />
        </SettingsProvider>
      </MemoryRouter>,
    )

    const heading = await screen.findByRole('heading', { name: 'Publications' })
    const section = heading.closest('section')
    const cards = section.querySelectorAll('.editorial-card')
    expect(cards).toHaveLength(3)
    expect(within(section).getByRole('link', { name: 'Article récent' }).getAttribute('href')).toBe('/articles/article-new')
    expect(within(section).getByRole('link', { name: 'Actualité récente' }).getAttribute('href')).toBe('/actualites/news-mid')
    expect(within(section).queryByText('Article plus ancien')).toBeNull()
  })
})
