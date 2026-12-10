import { describe, expect, it } from 'vitest'
import { resolveT4sMissionPharmacy } from './resolve-t4s-mission-pharmacy'

describe('resolveT4sMissionPharmacy', () => {
  it('resolves T4S accountID to a CRM pharmacy t4sId', () => {
    const pharmacies = new Set(['1-47'])
    const byIndex = new Map([['41', '1-47']])
    expect(resolveT4sMissionPharmacy('1-47', pharmacies, byIndex)).toBe('1-47')
    expect(resolveT4sMissionPharmacy('41', pharmacies, byIndex)).toBe('1-47')
    expect(resolveT4sMissionPharmacy('999', pharmacies, byIndex)).toBeNull()
  })
})
