export function parseT4sUnix(raw: string): Date | null {
  const unix = Number(raw.trim())
  if (!Number.isFinite(unix) || unix <= 0) return null
  return new Date(unix * 1000)
}
