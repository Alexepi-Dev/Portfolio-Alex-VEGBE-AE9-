import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { SettingsProvider, useSettings } from './SettingsContext'

function ThemeProbe() {
  const { theme, toggleTheme } = useSettings()
  return <button type="button" onClick={toggleTheme}>{theme}</button>
}

describe('site theme default', () => {
  beforeEach(() => {
    localStorage.clear()
    window.matchMedia = vi.fn(() => ({ matches: true }))
  })

  afterEach(() => {
    cleanup()
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('uses light mode by default even when the device prefers dark mode', () => {
    render(<SettingsProvider><ThemeProbe /></SettingsProvider>)

    expect(screen.getByRole('button').textContent).toBe('light')
    expect(document.documentElement.getAttribute('data-theme')).toBe('light')
  })

  it('preserves a saved theme and allows switching it manually', () => {
    localStorage.setItem('theme', 'dark')
    render(<SettingsProvider><ThemeProbe /></SettingsProvider>)

    fireEvent.click(screen.getByRole('button', { name: 'dark' }))

    expect(screen.getByRole('button').textContent).toBe('light')
    expect(localStorage.getItem('theme')).toBe('light')
  })
})
