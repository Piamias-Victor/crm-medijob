import { describe, it, expect } from 'vitest'
import { formatDateFr, formatDateTimeFr } from '@/view-models/format-date-fr'

describe('formatDateFr', () => {
  it('formats dates in French locale', () => {
    expect(formatDateFr(new Date('2026-03-01T12:00:00Z'))).toMatch(/2026/)
  })

  it('formats date and time in Europe/Paris', () => {
    expect(formatDateTimeFr(new Date('2022-10-07T10:14:24.000Z'))).toBe('07/10/2022 12:14')
  })
})
