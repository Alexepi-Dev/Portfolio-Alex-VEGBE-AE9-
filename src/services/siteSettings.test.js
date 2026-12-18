import { describe, expect, it } from 'vitest'
import { mapSiteSettings } from './siteSettings'

describe('site settings mapping', () => {
  it('exposes valid contact details and keeps the configured CV URL available to both consumers', () => {
    const settings = mapSiteSettings({
      availability: true,
      email: 'alexvegbe@gmail.com',
      phone: '+228 92597664',
      cv_path: '/documents/cv.pdf',
      socials: {},
    })

    expect(settings).toMatchObject({
      email: 'alexvegbe@gmail.com',
      phone: '+228 92597664',
      cvPath: '/documents/cv.pdf',
      cvUrl: '/documents/cv.pdf',
    })
  })

  it('omits invalid contact data and unsafe CV URLs', () => {
    const settings = mapSiteSettings({
      email: 'not-an-email',
      phone: 'call me',
      cv_path: '//example.com/cv.pdf',
    })

    expect(settings.email).toBe('')
    expect(settings.phone).toBe('')
    expect(settings.cvUrl).toBe('')
  })
})
