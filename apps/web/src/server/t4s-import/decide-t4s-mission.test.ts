import { describe, expect, it } from 'vitest'
import { decideT4sMission } from './decide-t4s-mission'

const job = {
  t4sId: 'j-1',
  trash: false,
  status: 'en-cours',
  accountId: '1-47',
}

describe('decideT4sMission', () => {
  const pharmacies = new Set(['1-47'])

  it('skips trash jobs', () => {
    expect(decideT4sMission({ ...job, trash: true }, pharmacies)).toEqual({
      kind: 'skip',
      reason: 'trash',
    })
  })

  it('skips Hello Work jobs', () => {
    expect(
      decideT4sMission({ ...job, status: 'imported-hello-work' }, pharmacies),
    ).toEqual({ kind: 'skip', reason: 'hello-work' })
  })

  it('skips jobs whose pharmacy is not in CRM', () => {
    expect(decideT4sMission(job, new Set())).toEqual({
      kind: 'skip',
      reason: 'no-pharmacy',
    })
  })

  it('keeps an active job linked to a CRM pharmacy', () => {
    expect(decideT4sMission(job, pharmacies)).toEqual({ kind: 'keep' })
  })
})
