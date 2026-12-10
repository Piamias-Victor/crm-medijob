import { describe, expect, it } from 'vitest'
import { mapT4sMissionStart } from './map-t4s-mission-start'

describe('mapT4sMissionStart', () => {
  it('prefers T4S start unix then creation unix', () => {
    const start = new Date('2026-11-01T00:00:00.000Z')
    const created = new Date('2026-01-01T00:00:00.000Z')
    expect(mapT4sMissionStart(start, created)).toEqual(start)
    expect(mapT4sMissionStart(null, created)).toEqual(created)
  })
})
