import { describe, expect, it, vi } from 'vitest'
import { persistT4sMissions } from './persist-t4s-missions'

const mission = {
  t4sId: 'j-1',
  pharmacyT4sId: '1-47',
  title: 'Préparateur Lyon',
  jobTitleName: 'Préparateur',
  contractType: 'CDI' as const,
  status: 'EN_RECHERCHE' as const,
  startDate: new Date('2026-01-15T00:00:00.000Z'),
  endDate: null,
  description: 'Annonce',
  notes: 'urgence',
  profilRecherche: 'Diplôme',
  createdAt: new Date('2026-01-15T00:00:00.000Z'),
}

describe('persistT4sMissions', () => {
  it('upserts kept missions using CRM pharmacy and job title ids', async () => {
    const upsertMission = vi.fn().mockResolvedValue({ id: 'm1', t4sId: 'j-1' })
    const ids = await persistT4sMissions({ kept: [mission] }, {
      pharmacyByT4sId: new Map([['1-47', 'ph-1']]),
      jobTitleIds: new Map([['Préparateur', 'jt-1'], ['Autre', 'jt-x']]),
      upsertMission,
    })
    expect(upsertMission).toHaveBeenCalledWith(
      expect.objectContaining({
        t4sId: 'j-1',
        pharmacyId: 'ph-1',
        jobTitleId: 'jt-1',
        description: 'Annonce',
        notes: 'urgence',
        profilRecherche: 'Diplôme',
        createdAt: new Date('2026-01-15T00:00:00.000Z'),
      }),
    )
    expect(ids.get('j-1')).toBe('m1')
  })
})
