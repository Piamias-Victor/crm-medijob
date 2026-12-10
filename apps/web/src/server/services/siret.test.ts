// @vitest-environment node
import { describe, it, expect, vi } from 'vitest'
import { searchPharmacySiret, searchSiret } from '@/server/services/siret'

const apiResponse = {
  results: [
    {
      nom_complet: 'PHARMACIE DU CENTRE',
      siege: {
        siret: '12345678900012',
        adresse: '10 RUE DE LA PAIX',
        code_postal: '75002',
        libelle_commune: 'PARIS',
      },
      activite_principale: '47.73Z',
      etat_administratif: 'A',
      nature_juridique: '5485',
    },
  ],
}

function fakeFetch(body: unknown, ok = true) {
  return vi.fn().mockResolvedValue({
    ok,
    json: async () => body,
  }) as unknown as typeof fetch
}

describe('searchSiret', () => {
  it('maps gouv API results to SiretResult[]', async () => {
    const results = await searchSiret('pharmacie', fakeFetch(apiResponse))

    expect(results).toEqual([
      {
        siret: '12345678900012',
        name: 'PHARMACIE DU CENTRE',
        address: '10 RUE DE LA PAIX',
        city: 'PARIS',
        postalCode: '75002',
        naf: '47.73Z',
        etat: 'A',
        legalNature: '5485',
      },
    ])
  })

  it('queries the recherche-entreprises endpoint with the encoded term', async () => {
    const fetcher = fakeFetch(apiResponse)
    await searchSiret('du centre', fetcher)

    const url = String(fetcher.mock.calls[0]?.[0])
    expect(url).toContain('recherche-entreprises.api.gouv.fr/search?')
    expect(url).toContain('q=du+centre')
  })

  it('filters pharmacy lookup by postal code', async () => {
    const fetcher = fakeFetch(apiResponse)
    await searchPharmacySiret('Pharmacie Dupont', '69003', fetcher)
    const url = String(fetcher.mock.calls[0]?.[0])
    expect(url).toContain('code_postal=69003')
    expect(url).toContain('per_page=25')
  })

  it('retries after HTTP 429 then returns results', async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 429, json: async () => ({}) })
      .mockResolvedValueOnce({ ok: true, json: async () => apiResponse })
    const wait = vi.fn().mockResolvedValue(undefined)
    const results = await searchSiret('pharmacie', fetcher as unknown as typeof fetch, wait)
    expect(results[0]?.siret).toBe('12345678900012')
    expect(wait).toHaveBeenCalled()
  })

  it('returns an empty list when the API has no results', async () => {
    expect(await searchSiret('zzz', fakeFetch({ results: [] }))).toEqual([])
  })

  it('throws when the API responds with an error status', async () => {
    await expect(searchSiret('x', fakeFetch({}, false))).rejects.toThrow()
  })
})
