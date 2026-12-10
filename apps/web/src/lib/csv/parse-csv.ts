import { CSV_SEPARATOR } from '@/lib/csv/build-csv'

export type ParsedCsv = {
  headers: string[]
  rows: string[][]
}

export function parseCsv(text: string, separator = CSV_SEPARATOR): ParsedCsv {
  const rows = parseRows(text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n'), separator)
    .filter((row) => row.some((cell) => cell.trim().length > 0))
  if (rows.length === 0) return { headers: [], rows: [] }
  const [headers, ...data] = rows
  return { headers: headers ?? [], rows: data }
}

function parseRows(text: string, separator: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let inQuotes = false
  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          cell += '"'
          i++
        } else {
          inQuotes = false
        }
        continue
      }
      cell += char
      continue
    }
    if (char === '"') {
      inQuotes = true
      continue
    }
    if (char === separator) {
      row.push(cell)
      cell = ''
      continue
    }
    if (char === '\n') {
      row.push(cell)
      rows.push(row)
      row = []
      cell = ''
      continue
    }
    cell += char
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell)
    rows.push(row)
  }
  return rows
}
