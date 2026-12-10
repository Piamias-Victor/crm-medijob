import { describe, expect, it } from 'vitest'
import { mapT4sMissionContract } from './map-t4s-mission-contract'

describe('mapT4sMissionContract', () => {
  it('maps T4S diffusion types to CRM ContractType', () => {
    expect(mapT4sMissionContract('permanent')).toEqual({ contractType: 'CDI', unknown: false })
    expect(mapT4sMissionContract('19ej74-interim')).toEqual({
      contractType: 'INTERIM',
      unknown: false,
    })
    expect(mapT4sMissionContract('temporary')).toEqual({ contractType: 'CDD', unknown: false })
    expect(mapT4sMissionContract('')).toEqual({ contractType: 'CDI', unknown: true })
  })
})
