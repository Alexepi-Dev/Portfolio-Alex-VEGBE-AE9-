import { afterEach, describe, expect, it, vi } from 'vitest'
import { parseEntry } from './editorialContent'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('parseEntry', () => {
  it('parses a valid Markdown entry with YAML front matter', async () => {
    const source = `---
title: Mon article test
date: 2026-09-14
description: Un résumé clair.
cover: /images/uploads/atelier-de-gravure-laser-en-action.webp
category: Innovation
tags:
  - Maker
  - React
---
## Contenu

Paragraphe de test.`

    const entry = await parseEntry('../content/articles/20260914-mon-article.md', source)

    expect(entry).toEqual({
      slug: '20260914-mon-article',
      title: 'Mon article test',
      description: 'Un résumé clair.',
      date: '2026-09-14',
      category: 'Innovation',
      cover: '/images/uploads/atelier-de-gravure-laser-en-action.webp',
      tags: ['Maker', 'React'],
      body: '## Contenu\n\nParagraphe de test.',
    })
  })

  it('returns null when required fields or front matter are missing', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})

    const missingTitle = `---
date: 2026-09-14
description: Description sans titre
---
Corps`
    const missingFrontMatter = '# Pas de front matter'
    const invalidDate = `---
title: Titre
date: pas-une-date
description: Résumé
---
Corps`

    expect(await parseEntry('../content/articles/a.md', missingTitle)).toBeNull()
    expect(await parseEntry('../content/articles/b.md', missingFrontMatter)).toBeNull()
    expect(await parseEntry('../content/articles/c.md', invalidDate)).toBeNull()
  })

  it('strips invalid or unsafe cover URLs while keeping valid entry fields', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    const unsafeCover = `---
title: Article couverture invalide
date: 2026-10-01
description: Test de couverture
cover: javascript:alert(1)
---
Contenu`

    const httpCover = `---
title: Article couverture http
date: 2026-10-01
description: Test de couverture
cover: http://example.com/image.png
---
Contenu`

    const entry1 = await parseEntry('../content/articles/unsafe.md', unsafeCover)
    const entry2 = await parseEntry('../content/articles/http.md', httpCover)

    expect(entry1).not.toBeNull()
    expect(entry1.cover).toBe('')
    expect(entry2).not.toBeNull()
    expect(entry2.cover).toBe('')
    expect(errorSpy).toHaveBeenCalled()
  })
})
