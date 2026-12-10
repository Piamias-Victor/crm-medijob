import { describe, expect, it } from 'vitest'
import { parseBoardApplications } from './parse-board-applications'

describe('parseBoardApplications', () => {
  it('maps missing offre_id to null', () => {
    const rows = parseBoardApplications([
      { id: 's1', prenom: 'A', nom: 'B', email: 'a@b.fr' },
    ])
    expect(rows[0]?.offre_id).toBeNull()
  })

  it('skips rows with empty email instead of failing the batch', () => {
    const rows = parseBoardApplications([
      { id: 'legacy', prenom: 'X', nom: 'Y', email: '' },
      {
        id: 'ok',
        offre_id: 'listing-1',
        prenom: 'Léa',
        nom: 'Martin',
        email: 'lea@site.fr',
      },
    ])
    expect(rows).toHaveLength(1)
    expect(rows[0]?.id).toBe('ok')
  })
})
