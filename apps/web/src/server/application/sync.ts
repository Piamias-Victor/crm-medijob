import type { BoardApplication } from '@/server/job-board/applications-port'
import { resolveBoardListingId, type OwnedListing } from '@/server/application/resolve-listing'
import { toIngestApplication, type IngestApplication } from '@/server/application/sync-map'

export type { OwnedListing }

export type SyncDeps = {
  listSubmissions: () => Promise<BoardApplication[]>
  listOwnedListings: () => Promise<OwnedListing[]>
  findByBoardSubmissionIds: (ids: string[]) => Promise<Array<{ boardSubmissionId: string }>>
  createPending: (data: IngestApplication) => Promise<unknown>
}

export type SyncResult = { fetched: number; created: number; skipped: number }

export async function syncApplications(deps: SyncDeps): Promise<SyncResult> {
  const fetched = await deps.listSubmissions()
  const listings = await deps.listOwnedListings()
  const existing = await deps.findByBoardSubmissionIds(fetched.map((row) => row.id))
  const seen = new Set(existing.map((row) => row.boardSubmissionId))
  let created = 0
  let skipped = 0
  for (const row of fetched) {
    const listingId = resolveBoardListingId(row, listings)
    if (!listingId || seen.has(row.id)) {
      skipped += 1
      continue
    }
    await deps.createPending(toIngestApplication({ ...row, offre_id: listingId }))
    created += 1
  }
  return { fetched: fetched.length, created, skipped }
}
