export function resolveT4sMissionPharmacy(
  accountId: string,
  pharmacyT4sIds: Set<string>,
  indexToT4sId: Map<string, string>,
): string | null {
  if (pharmacyT4sIds.has(accountId)) return accountId
  const fromIndex = indexToT4sId.get(accountId)
  if (fromIndex && pharmacyT4sIds.has(fromIndex)) return fromIndex
  return null
}
