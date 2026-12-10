import type { ContractType, MissionStatus, PrismaClient } from '@prisma/client'

export type T4sMissionWrite = {
  t4sId: string
  pharmacyId: string
  jobTitleId: string
  title: string
  contractType: ContractType
  status: MissionStatus
  startDate: Date
  endDate: Date | null
  description: string | null
  notes: string | null
  profilRecherche: string | null
  createdAt?: Date | null
}

export async function upsertT4sMission(db: PrismaClient, input: T4sMissionWrite) {
  const data = {
    t4sId: input.t4sId,
    title: input.title,
    contractType: input.contractType,
    status: input.status,
    startDate: input.startDate,
    endDate: input.endDate,
    description: input.description,
    notes: input.notes,
    profilRecherche: input.profilRecherche,
    pharmacy: { connect: { id: input.pharmacyId } },
    jobTitle: { connect: { id: input.jobTitleId } },
    ...(input.createdAt ? { createdAt: input.createdAt } : {}),
  }
  return db.mission.upsert({ where: { t4sId: input.t4sId }, create: data, update: data })
}
