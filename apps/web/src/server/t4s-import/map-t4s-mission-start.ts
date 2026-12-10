export function mapT4sMissionStart(start: Date | null, created: Date | null): Date {
  return start ?? created ?? new Date(0)
}
