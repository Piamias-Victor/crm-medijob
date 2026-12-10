import type { ContractType } from '@prisma/client'

export function mapT4sMissionContract(diffusion: string): {
  contractType: ContractType
  unknown: boolean
} {
  const value = diffusion.trim().toLowerCase()
  if (value.includes('interim')) return { contractType: 'INTERIM', unknown: false }
  if (value === 'temporary') return { contractType: 'CDD', unknown: false }
  if (value === 'permanent') return { contractType: 'CDI', unknown: false }
  return { contractType: 'CDI', unknown: true }
}
