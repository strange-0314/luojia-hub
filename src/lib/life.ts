export const LIFE_WEEKS = 4000

export function weeksLived(birthYear: number, birthMonth: number, now = new Date()): number {
  const birth = new Date(birthYear, Math.max(0, birthMonth - 1), 1)
  const ms = now.getTime() - birth.getTime()
  if (ms <= 0) return 0
  return Math.min(LIFE_WEEKS, Math.floor(ms / (7 * 86_400_000)))
}

export function universityWindow(birthYear: number, birthMonth: number): { start: number; end: number } {
  const enrollYear = birthYear + 18
  const startDate = new Date(enrollYear, 8, 1)
  const birth = new Date(birthYear, Math.max(0, birthMonth - 1), 1)
  const start = Math.max(0, Math.floor((startDate.getTime() - birth.getTime()) / (7 * 86_400_000)))
  return { start, end: Math.min(LIFE_WEEKS - 1, start + 4 * 52) }
}

export function heatmapDays(days = 119, now = new Date()): string[] {
  const list: string[] = []
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  cursor.setDate(cursor.getDate() - (days - 1))
  for (let i = 0; i < days; i += 1) {
    const y = cursor.getFullYear()
    const m = String(cursor.getMonth() + 1).padStart(2, '0')
    const d = String(cursor.getDate()).padStart(2, '0')
    list.push(`${y}-${m}-${d}`)
    cursor.setDate(cursor.getDate() + 1)
  }
  return list
}
