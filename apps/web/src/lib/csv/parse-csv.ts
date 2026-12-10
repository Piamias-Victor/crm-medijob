import { CSV_SEPARATOR } from '@/lib/csv/build-csv'

export type ParsedCsv = {
  headers: string[]
  rows: string[][]
}

/** Prefer `;` (CRM export). Fall back to `,` when header is comma-heavy (T4S). */
export function detectCsvSeparator(text: string): string {
  const line = text.replace(/^\uFEFF/, '').split(/\r?\n/, 1)[0] ?? ''
  let commas = 0
  let semis = 0
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        i++
        continue
      }
      inQuotes = !inQuotes
      continue
    }
    if (inQuotes) continue
    if (char === ',') commas++
    if (char === ';') semis++
  }
  return commas > semis ? ',' : CSV_SEPARATOR
}

export function parseCsv(text: string): ParsedCsv {
  const normalized = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n')
  const separator = detectCsvSeparator(normalized)
  const table: string[][] = []
  let cells: string[] = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < normalized.length; i++) {
    const char = normalized[i]
    if (inQuotes) {
      if (char === '"') {
        if (normalized[i + 1] === '"') {
          current += '"'
          i++
        } else {
          inQuotes = false
        }
      } else {
        current += char
      }
      continue
    }
    if (char === '"') {
      inQuotes = true
      continue
    }
    if (char === separator) {
      cells.push(current)
      current = ''
      continue
    }
    if (char === '\n') {
      flushRow(table, cells, current)
      cells = []
      current = ''
      continue
    }
    current += char
  }
  flushRow(table, cells, current)
  if (table.length === 0) return { headers: [], rows: [] }
  const [headers, ...rows] = table
  return { headers: headers ?? [], rows }
}

function flushRow(table: string[][], cells: string[], current: string) {
  const row = [...cells, current]
  if (row.some((cell) => cell.trim().length > 0)) table.push(row)
}
