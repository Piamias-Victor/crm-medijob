import { describe, expect, it } from 'vitest'
import { mapT4sMissionJobTitle } from './map-t4s-mission-job-title'

describe('mapT4sMissionJobTitle', () => {
  it('guesses CRM JobTitle from T4S job title text', () => {
    expect(mapT4sMissionJobTitle('Préparateur H/F Lyon')).toBe('Préparateur')
    expect(mapT4sMissionJobTitle('Pharmacien adjoint')).toBe('Pharmacien')
    expect(mapT4sMissionJobTitle('Étudiant en pharmacie')).toBe('Étudiant en pharmacie')
    expect(mapT4sMissionJobTitle('Pharmacie du Centre')).toBe('Autre')
  })
})
