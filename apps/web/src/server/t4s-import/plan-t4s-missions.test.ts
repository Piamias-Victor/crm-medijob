import { describe, expect, it } from 'vitest'
import type { T4sJobRow } from './parse-job-ref'
import { planT4sMissions } from './plan-t4s-missions'

const job = (over: Partial<T4sJobRow> = {}): T4sJobRow => ({
  t4sId: 'j-1',
  title: 'Préparateur Lyon',
  accountId: '1-47',
  accountTitle: 'Pharmacie Dupont',
  trash: false,
  status: 'en-cours',
  startAt: null,
  endAt: null,
  createdAt: new Date('2026-01-15T00:00:00.000Z'),
  diffusionContractType: 'permanent',
  description: null,
  notes: null,
  profilRecherche: null,
  ...over,
})

describe('planT4sMissions', () => {
  it('keeps a job as a CRM Mission when pharmacy exists', () => {
    const report = planT4sMissions(
      [
        job({
          description: 'Annonce',
          notes: 'urgence',
          profilRecherche: 'Diplôme',
        }),
      ],
      new Set(['1-47']),
      new Map(),
    )
    expect(report.skipped).toEqual([])
    expect(report.kept).toEqual([
      expect.objectContaining({
        t4sId: 'j-1',
        pharmacyT4sId: '1-47',
        title: 'Préparateur Lyon',
        jobTitleName: 'Préparateur',
        contractType: 'CDI',
        status: 'EN_RECHERCHE',
        startDate: new Date('2026-01-15T00:00:00.000Z'),
        createdAt: new Date('2026-01-15T00:00:00.000Z'),
        description: 'Annonce',
        notes: 'urgence',
        profilRecherche: 'Diplôme',
      }),
    ])
  })

  it('skips trash Hello Work and unknown pharmacy', () => {
    const report = planT4sMissions(
      [
        job({ t4sId: 't', trash: true }),
        job({ t4sId: 'h', status: 'imported-hello-work' }),
        job({ t4sId: 'x', accountId: 'missing' }),
      ],
      new Set(['1-47']),
      new Map(),
    )
    expect(report.kept).toEqual([])
    expect(report.skipped.map((row) => row.reason)).toEqual(['trash', 'hello-work', 'no-pharmacy'])
  })
})
