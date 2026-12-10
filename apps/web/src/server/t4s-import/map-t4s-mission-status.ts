import type { MissionStatus } from '@prisma/client'

const STATUSES: Record<string, MissionStatus> = {
  'en-cours': 'EN_RECHERCHE',
  'a-lancer': 'EN_RECHERCHE',
  '19ej74-piste-identifiee': 'EN_RECHERCHE',
  cloturee: 'POURVU',
  '19ej74-gagne': 'POURVU',
  annulee: 'ANNULEE',
  '19ej74-abandonne': 'ANNULEE',
  '19ej74-reporte': 'A_POURVOIR',
}

export function mapT4sMissionStatus(status: string): MissionStatus {
  return STATUSES[status] ?? 'EN_RECHERCHE'
}
