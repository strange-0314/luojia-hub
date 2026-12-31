import type { CourseItem, GpaBand, TargetTier } from '../types'

export const WHU_GPA_SCALE: GpaBand[] = [
  { min: 90, max: 100, gpa: 4.0, grade: 'A' },
  { min: 85, max: 89, gpa: 3.7, grade: 'A-' },
  { min: 82, max: 84, gpa: 3.3, grade: 'B+' },
  { min: 78, max: 81, gpa: 3.0, grade: 'B' },
  { min: 75, max: 77, gpa: 2.7, grade: 'B-' },
  { min: 72, max: 74, gpa: 2.3, grade: 'C+' },
  { min: 68, max: 71, gpa: 2.0, grade: 'C' },
  { min: 64, max: 67, gpa: 1.5, grade: 'C-' },
  { min: 60, max: 63, gpa: 1.0, grade: 'D' },
  { min: 0, max: 59, gpa: 0.0, grade: 'F' },
]

export const TARGET_MIN_SCORE: Record<TargetTier, number> = {
  '4.0': 90,
  '3.7': 85,
  '3.3': 82,
  '3.0': 78,
  pass: 60,
}

export const TARGET_LABEL: Record<TargetTier, string> = {
  '4.0': '4.0（90 分）',
  '3.7': '3.7（85 分）',
  '3.3': '3.3（82 分）',
  '3.0': '3.0（78 分）',
  pass: '及格 60',
}

export function clampScore(score: number): number {
  if (!Number.isFinite(score)) return 0
  return Math.min(100, Math.max(0, score))
}

/** Map a percentage score onto the official WHU segmented 4.0 table. */
export function scoreToGpa(score: number): number {
  const s = clampScore(score)
  if (s >= 90) return 4.0
  if (s >= 85) return 3.7
  if (s >= 82) return 3.3
  if (s >= 78) return 3.0
  if (s >= 75) return 2.7
  if (s >= 72) return 2.3
  if (s >= 68) return 2.0
  if (s >= 64) return 1.5
  if (s >= 60) return 1.0
  return 0
}

export function scoreToGrade(score: number): string {
  const gpa = scoreToGpa(score)
  return WHU_GPA_SCALE.find((band) => band.gpa === gpa)?.grade ?? 'F'
}

export function creditPoint(score: number, credits: number): number {
  return scoreToGpa(score) * credits
}

export function weightedGpa(courses: Pick<CourseItem, 'credits' | 'score'>[]): number {
  const totalCredits = courses.reduce((sum, c) => sum + (Number.isFinite(c.credits) ? c.credits : 0), 0)
  if (totalCredits <= 0) return 0
  const points = courses.reduce((sum, c) => sum + creditPoint(c.score, c.credits), 0)
  return points / totalCredits
}

export function courseContributions(courses: CourseItem[]): {
  id: string
  name: string
  credits: number
  score: number
  gpa: number
  points: number
  share: number
}[] {
  const totalPoints = courses.reduce((sum, c) => sum + creditPoint(c.score, c.credits), 0)
  return courses.map((c) => {
    const points = creditPoint(c.score, c.credits)
    return {
      id: c.id,
      name: c.name,
      credits: c.credits,
      score: c.score,
      gpa: scoreToGpa(c.score),
      points,
      share: totalPoints > 0 ? points / totalPoints : 0,
    }
  })
}

export type TargetStatus = '稳了' | '冲一把' | '已超满分'

export interface TargetScoreResult {
  needed: number
  raw: number
  status: TargetStatus
  compositeIfFull: number
  alreadySafe: boolean
}

/**
 * Reverse-calculate the minimum final exam score.
 * usualWeight is the 平时成绩占比 in 0–1 (e.g. 0.3).
 * Composite = usual * usualWeight + final * (1 - usualWeight).
 */
export function minFinalScore(
  usualScore: number,
  usualWeight: number,
  targetMin: number,
): TargetScoreResult {
  const usual = clampScore(usualScore)
  const weight = Math.min(1, Math.max(0, usualWeight))
  const target = clampScore(targetMin)
  const finalWeight = 1 - weight

  if (finalWeight <= 1e-9) {
    const alreadySafe = usual + 1e-9 >= target
    return {
      needed: alreadySafe ? 0 : 101,
      raw: alreadySafe ? 0 : Number.POSITIVE_INFINITY,
      status: alreadySafe ? '稳了' : '已超满分',
      compositeIfFull: usual,
      alreadySafe,
    }
  }

  const raw = (target - usual * weight) / finalWeight
  const compositeIfFull = usual * weight + 100 * finalWeight
  const alreadySafe = raw <= 0
  const needed = alreadySafe ? 0 : raw

  let status: TargetStatus
  if (alreadySafe) status = '稳了'
  else if (needed > 100) status = '已超满分'
  else if (needed > 85) status = '冲一把'
  else status = '稳了'

  return { needed, raw, status, compositeIfFull, alreadySafe }
}

export function formatGpa(gpa: number): string {
  return gpa.toFixed(2)
}

export function formatScore(score: number): string {
  if (!Number.isFinite(score)) return '—'
  return (Math.round(score * 10) / 10).toFixed(1)
}
