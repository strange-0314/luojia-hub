export function todayISO(now = new Date()): string {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function monthISO(now = new Date()): string {
  return todayISO(now).slice(0, 7)
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, (m ?? 1) - 1, d ?? 1)
}

export function daysUntil(iso: string, now = new Date()): number {
  const target = parseISODate(iso)
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.round((target.getTime() - start.getTime()) / 86_400_000)
}

export function formatCountdown(iso: string, now = new Date()): string {
  const days = daysUntil(iso, now)
  if (days > 1) return `还有 ${days} 天`
  if (days === 1) return '明天考试'
  if (days === 0) return '就是今天'
  return `已过 ${Math.abs(days)} 天`
}

export function uid(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

export function nowStamp(now = new Date()): string {
  const hh = String(now.getHours()).padStart(2, '0')
  const mm = String(now.getMinutes()).padStart(2, '0')
  return `${todayISO(now)} ${hh}:${mm}`
}
