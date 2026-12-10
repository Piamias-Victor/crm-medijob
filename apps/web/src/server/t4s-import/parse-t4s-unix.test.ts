import { describe, expect, it } from 'vitest'
import { parseT4sUnix } from './parse-t4s-unix'

describe('parseT4sUnix', () => {
  it('reads a unix consent date and skips zero', () => {
    expect(parseT4sUnix('1761980790')).toEqual(new Date(1761980790 * 1000))
    expect(parseT4sUnix('0')).toBeNull()
    expect(parseT4sUnix('')).toBeNull()
  })
})
