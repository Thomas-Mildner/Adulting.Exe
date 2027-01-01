// Meter readings are keyed by a German month label. Depending on where a row
// was created the same month is spelled "Jan 2026", "Jan. 2026" or "März 2026".
// Manually entered labels may also use English names ("May 2026").

export const MONTHS_DE_SHORT = [
  "Jan", "Feb", "Mär", "Apr", "Mai", "Jun",
  "Jul", "Aug", "Sep", "Okt", "Nov", "Dez",
]

// Differing English spellings, mapped to the month index
const MONTHS_EN_SHORT: Record<string, number> = { mar: 2, may: 4, oct: 9, dec: 11 }

export function parseMonthLabel(label: string): Date | null {
  const cleaned = label.normalize("NFC").trim().toLowerCase()
  const prefix = cleaned.slice(0, 3)
  const index = MONTHS_EN_SHORT[prefix] ?? MONTHS_DE_SHORT.findIndex((name) => name.toLowerCase() === prefix)
  const year = cleaned.match(/\d{4}/)
  return index >= 0 && year ? new Date(parseInt(year[0]), index, 1) : null
}

/** "2026-01" → "Jan 2026". Expects an already validated YYYY-MM string. */
export function isoMonthToLabel(isoMonth: string): string {
  const [year, month] = isoMonth.split("-")
  return `${MONTHS_DE_SHORT[Number(month) - 1]} ${year}`
}
