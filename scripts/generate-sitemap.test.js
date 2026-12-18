import { describe, expect, it } from 'vitest'
import { buildSitemap, escapeXml } from './generate-sitemap'

describe('sitemap generation', () => {
  it('escapes XML values and removes duplicates and admin paths', () => {
    expect(escapeXml(`a&b <c> "d"`)).toBe('a&amp;b &lt;c&gt; &quot;d&quot;')

    const sitemap = buildSitemap([
      { path: '/' },
      { path: '/articles/example', lastmod: '2026-09-14' },
      { path: '/articles/example' },
      { path: '/administration' },
      { path: '/ae9' },
      { path: '/admin' },
      { path: '/admin/' },
    ])

    expect(sitemap.match(/<loc>/g)).toHaveLength(2)
    expect(sitemap).toContain('<lastmod>2026-09-14</lastmod>')
    expect(sitemap).not.toContain('/administration')
    expect(sitemap).not.toContain('/ae9')
    expect(sitemap).not.toContain('/admin/')
  })
})
