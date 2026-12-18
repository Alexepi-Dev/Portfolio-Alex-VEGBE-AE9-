import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import { SettingsProvider } from '../context/SettingsContext'
import Testimonials from './Testimonials'

afterEach(cleanup)

describe('Testimonials', () => {
  it('does not render a testimonials section while no real testimonials are configured', () => {
    render(
      <SettingsProvider>
        <Testimonials />
      </SettingsProvider>,
    )

    expect(document.querySelector('.testimonials-section')).toBeNull()
  })
})
