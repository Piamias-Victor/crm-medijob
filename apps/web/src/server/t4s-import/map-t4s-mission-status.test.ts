import { describe, expect, it } from 'vitest'
import { mapT4sMissionStatus } from './map-t4s-mission-status'

describe('mapT4sMissionStatus', () => {
  it('maps T4S job status to CRM MissionStatus', () => {
    expect(mapT4sMissionStatus('en-cours')).toBe('EN_RECHERCHE')
    expect(mapT4sMissionStatus('a-lancer')).toBe('EN_RECHERCHE')
    expect(mapT4sMissionStatus('cloturee')).toBe('POURVU')
    expect(mapT4sMissionStatus('19ej74-gagne')).toBe('POURVU')
    expect(mapT4sMissionStatus('annulee')).toBe('ANNULEE')
    expect(mapT4sMissionStatus('19ej74-abandonne')).toBe('ANNULEE')
    expect(mapT4sMissionStatus('19ej74-reporte')).toBe('A_POURVOIR')
  })
})
