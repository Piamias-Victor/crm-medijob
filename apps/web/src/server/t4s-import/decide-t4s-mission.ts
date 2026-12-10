export type T4sMissionProbe = {
  trash: boolean
  status: string
  accountId: string
}

export type MissionDecision =
  | { kind: 'skip'; reason: 'trash' | 'hello-work' | 'no-pharmacy' }
  | { kind: 'keep' }

export function decideT4sMission(
  job: T4sMissionProbe,
  pharmacyT4sIds: Set<string>,
): MissionDecision {
  if (job.trash) return { kind: 'skip', reason: 'trash' }
  if (job.status.includes('hello-work')) return { kind: 'skip', reason: 'hello-work' }
  if (!job.accountId.trim() || !pharmacyT4sIds.has(job.accountId)) {
    return { kind: 'skip', reason: 'no-pharmacy' }
  }
  return { kind: 'keep' }
}
