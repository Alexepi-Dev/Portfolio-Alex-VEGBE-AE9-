import { describe, expect, it } from 'vitest'
import { buildLegacyProjectRecords, sortProjects } from './projects'

describe('project ordering', () => {
  it('uses the translated static titles when database ordering is absent', () => {
    const projects = [{ id: 'z-project' }, { id: 'a-project' }]
    const translations = {
      'z-project': { title: 'Zulu' },
      'a-project': { title: 'Alpha' },
    }

    expect(sortProjects(projects, 'en', translations).map(({ id }) => id))
      .toEqual(['a-project', 'z-project'])
  })

  it('uses the saved order for managed projects and handles an empty list', () => {
    expect(sortProjects([{ id: 'later', sort_order: 2 }, { id: 'first', sort_order: 1 }]).map(({ id }) => id))
      .toEqual(['first', 'later'])
    expect(sortProjects([])).toEqual([])
  })
})

describe('legacy project records', () => {
  it('creates bilingual, publishable records for every existing portfolio project', () => {
    const records = buildLegacyProjectRecords()
    const pendant = records.find(({ id }) => id === 'pendentif')
    const sign = records.find(({ id }) => id === 'enseigneFortnite')
    const game = records.find(({ id }) => id === 'lettres')

    expect(records).toHaveLength(8)
    expect(records.every(({ published }) => published)).toBe(true)
    expect(pendant).toMatchObject({
      title_fr: 'Pendentif Symbolique Entrelacé',
      title_en: 'Interlaced Symbolic Pendant',
      width: 900,
      height: 983,
    })
    expect(sign.id).toBe('enseigneFortnite')
    expect(game.links.route).toBe('/lettres-mysteres')
  })
})
