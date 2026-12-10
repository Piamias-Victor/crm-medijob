import { z } from 'zod'
import type { BoardApplication } from '@/server/job-board/applications-port'

const requiredText = z.string().trim().min(1)
const optionalText = z
  .union([z.string(), z.null()])
  .optional()
  .transform((value) => {
    const trimmed = value?.trim() ?? ''
    return trimmed === '' ? null : trimmed
  })

export const boardApplicationSchema = z.object({
  id: z.string().min(1),
  offre_id: z.union([z.string(), z.null()]).optional(),
  prenom: requiredText,
  nom: requiredText,
  email: requiredText,
  telephone: optionalText,
  ville: optionalText,
  cv_url: optionalText,
  message: optionalText,
  created_at: optionalText,
})

export function parseBoardApplications(payload: unknown): BoardApplication[] {
  if (!Array.isArray(payload)) return []
  const rows: BoardApplication[] = []
  for (const item of payload) {
    const parsed = boardApplicationSchema.safeParse(item)
    if (!parsed.success) continue
    const row = parsed.data
    rows.push({
      id: row.id,
      offre_id: row.offre_id?.trim() || null,
      prenom: row.prenom,
      nom: row.nom,
      email: row.email,
      telephone: row.telephone ?? null,
      ville: row.ville ?? null,
      cv_url: row.cv_url ?? null,
      message: row.message ?? null,
      created_at: row.created_at ?? undefined,
    })
  }
  return rows
}
