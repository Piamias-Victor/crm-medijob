import { z } from 'zod'

const API_URL = 'https://recherche-entreprises.api.gouv.fr/search'

const siegeSchema = z
  .object({
    siret: z.string().optional(),
    adresse: z.string().optional(),
    code_postal: z.string().optional(),
    libelle_commune: z.string().optional(),
  })
  .optional()

const apiSchema = z.object({
  results: z
    .array(
      z.object({
        nom_complet: z.string().nullish(),
        activite_principale: z.string().nullish(),
        etat_administratif: z.string().nullish(),
        nature_juridique: z.string().nullish(),
        siege: siegeSchema,
      }),
    )
    .default([]),
})

export const siretResultSchema = z.object({
  siret: z.string(),
  name: z.string(),
  address: z.string(),
  city: z.string(),
  postalCode: z.string(),
  naf: z.string().optional(),
  etat: z.string().optional(),
  legalNature: z.string().optional(),
})

export type SiretResult = z.infer<typeof siretResultSchema>

type Wait = (ms: number) => Promise<void>
const defaultWait: Wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export async function searchSiret(
  query: string,
  fetcher: typeof fetch = fetch,
  wait: Wait = defaultWait,
): Promise<SiretResult[]> {
  return fetchSiret(siretUrl(query), fetcher, wait)
}

export async function searchPharmacySiret(
  name: string,
  postalCode: string,
  fetcher: typeof fetch = fetch,
  wait: Wait = defaultWait,
): Promise<SiretResult[]> {
  return fetchSiret(
    siretUrl(name, { code_postal: postalCode, per_page: '25' }),
    fetcher,
    wait,
  )
}

function siretUrl(query: string, extra: Record<string, string> = {}) {
  return `${API_URL}?${new URLSearchParams({ q: query, per_page: '5', ...extra })}`
}

async function fetchSiret(url: string, fetcher: typeof fetch, wait: Wait): Promise<SiretResult[]> {
  let lastStatus = 0
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetcher(url)
    if (res.ok) {
      const { results } = apiSchema.parse(await res.json())
      return results.filter((r) => r.siege?.siret).map((r) => ({
        siret: r.siege?.siret ?? '',
        name: r.nom_complet ?? '',
        address: r.siege?.adresse ?? '',
        city: r.siege?.libelle_commune ?? '',
        postalCode: r.siege?.code_postal ?? '',
        naf: r.activite_principale ?? '',
        ...(r.etat_administratif ? { etat: r.etat_administratif } : {}),
        ...(r.nature_juridique ? { legalNature: r.nature_juridique } : {}),
      }))
    }
    lastStatus = res.status
    if (res.status !== 429 || attempt === 3) break
    await wait(400 * 2 ** attempt)
  }
  throw new Error(`SIRET lookup failed (${lastStatus})`)
}
