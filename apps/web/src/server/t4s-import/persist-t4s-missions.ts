import type { T4sMissionWrite } from '@/server/db/repositories/t4s-upsert-mission'
import type { PlannedT4sMission } from './plan-t4s-missions'

export async function persistT4sMissions(
  plan: { kept: PlannedT4sMission[] },
  deps: {
    pharmacyByT4sId: Map<string, string>
    jobTitleIds: Map<string, string>
    upsertMission: (row: T4sMissionWrite) => Promise<{ id: string; t4sId: string | null }>
  },
) {
  const ids = new Map<string, string>()
  for (const row of plan.kept) {
    const pharmacyId = deps.pharmacyByT4sId.get(row.pharmacyT4sId)
    const jobTitleId = deps.jobTitleIds.get(row.jobTitleName) ?? deps.jobTitleIds.get('Autre')
    if (!pharmacyId || !jobTitleId) continue
    const saved = await deps.upsertMission({
      t4sId: row.t4sId,
      pharmacyId,
      jobTitleId,
      title: row.title,
      contractType: row.contractType,
      status: row.status,
      startDate: row.startDate,
      endDate: row.endDate,
      description: row.description,
      notes: row.notes,
      profilRecherche: row.profilRecherche,
      createdAt: row.createdAt,
    })
    ids.set(row.t4sId, saved.id)
  }
  return ids
}
