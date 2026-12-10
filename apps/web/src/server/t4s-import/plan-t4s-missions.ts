import type { ContractType, MissionStatus } from '@prisma/client'
import { decideT4sMission } from './decide-t4s-mission'
import { mapT4sMissionContract } from './map-t4s-mission-contract'
import { mapT4sMissionJobTitle } from './map-t4s-mission-job-title'
import { mapT4sMissionStart } from './map-t4s-mission-start'
import { mapT4sMissionStatus } from './map-t4s-mission-status'
import type { T4sJobRow } from './parse-job-ref'
import { resolveT4sMissionPharmacy } from './resolve-t4s-mission-pharmacy'

export type PlannedT4sMission = {
  t4sId: string
  pharmacyT4sId: string
  title: string
  jobTitleName: string
  contractType: ContractType
  status: MissionStatus
  startDate: Date
  endDate: Date | null
  createdAt: Date | null
  description: string | null
  notes: string | null
  profilRecherche: string | null
}

export function planT4sMissions(
  jobs: T4sJobRow[],
  pharmacyT4sIds: Set<string>,
  indexToT4sId: Map<string, string>,
) {
  const skipped: { t4sId: string; reason: string }[] = []
  const kept: PlannedT4sMission[] = []
  for (const job of jobs) {
    const pharmacyT4sId = resolveT4sMissionPharmacy(job.accountId, pharmacyT4sIds, indexToT4sId)
    const decision = decideT4sMission(
      { trash: job.trash, status: job.status, accountId: pharmacyT4sId ?? '' },
      pharmacyT4sIds,
    )
    if (decision.kind === 'skip' || !pharmacyT4sId) {
      skipped.push({
        t4sId: job.t4sId,
        reason: decision.kind === 'skip' ? decision.reason : 'no-pharmacy',
      })
      continue
    }
    const contract = mapT4sMissionContract(job.diffusionContractType)
    kept.push({
      t4sId: job.t4sId,
      pharmacyT4sId,
      title: job.title.trim() || 'Mission T4S',
      jobTitleName: mapT4sMissionJobTitle(job.title),
      contractType: contract.contractType,
      status: mapT4sMissionStatus(job.status),
      startDate: mapT4sMissionStart(job.startAt, job.createdAt),
      endDate: job.endAt,
      createdAt: job.createdAt,
      description: job.description,
      notes: job.notes ?? (contract.unknown ? 'Contrat T4S inconnu' : null),
      profilRecherche: job.profilRecherche,
    })
  }
  return { skipped, kept }
}
