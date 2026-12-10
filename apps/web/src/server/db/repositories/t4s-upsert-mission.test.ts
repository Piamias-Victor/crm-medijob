import { describe, expect, it, vi } from 'vitest'
import { upsertT4sMission } from './t4s-upsert-mission'

describe('upsertT4sMission', () => {
  it('upserts a Mission by t4sId', async () => {
    const db = { mission: { upsert: vi.fn().mockResolvedValue({ id: 'm1' }) } }
    await upsertT4sMission(db as never, {
      t4sId: 'j-1',
      pharmacyId: 'ph-1',
      jobTitleId: 'jt-1',
      title: 'Préparateur Lyon',
      contractType: 'CDI',
      status: 'EN_RECHERCHE',
      startDate: new Date('2026-01-15T00:00:00.000Z'),
      endDate: null,
      description: 'Annonce',
      notes: 'urgence',
      profilRecherche: null,
    })
    expect(db.mission.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { t4sId: 'j-1' },
        create: expect.objectContaining({
          description: 'Annonce',
          notes: 'urgence',
        }),
      }),
    )
  })
})
