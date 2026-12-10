import { textsFromT4sJob } from '@/server/t4s-mission-texts/texts-from-t4s-job'
import { parseT4sUnix } from './parse-t4s-unix'

export type T4sJobRef = {
  title: string
  accountId: string
  accountTitle: string
}

export type T4sJobRow = { t4sId: string } & T4sJobRef & {
  trash: boolean
  status: string
  startAt: Date | null
  endAt: Date | null
  createdAt: Date | null
  diffusionContractType: string
  description: string | null
  notes: string | null
  profilRecherche: string | null
}

export function parseJobRef(raw: Record<string, string>): T4sJobRow {
  const texts = textsFromT4sJob(raw)
  return {
    t4sId: raw.id_unique ?? '',
    title: raw.title ?? '',
    accountId: raw.accountID ?? '',
    accountTitle: raw.accountTitle ?? '',
    trash: raw.trash === '1',
    status: raw.status ?? '',
    startAt: parseT4sUnix(raw.startDate ?? ''),
    endAt: parseT4sUnix(raw.endDate ?? ''),
    createdAt: parseT4sUnix(raw.creationDate ?? ''),
    diffusionContractType: raw.diffusion_contract_type ?? '',
    description: texts.description,
    notes: texts.notes,
    profilRecherche: texts.profilRecherche,
  }
}
