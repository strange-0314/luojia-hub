import { SEED_COURSES, SEED_EXAMS } from '../data/seed'
import type { AppData } from '../types'

export const STORAGE_KEY = 'luojia-hub-v1'

export function defaultData(): AppData {
  return {
    version: 1,
    theme: 'light',
    exams: SEED_EXAMS.map((exam) => ({ ...exam })),
    courses: SEED_COURSES.map((course) => ({ ...course })),
    wrongBook: [],
    flashProgress: {},
    quizAttempts: [],
    favorites: [],
    checkins: [],
    pomodoro: { focusMin: 25, breakMin: 5, preset: '25/5' },
    focusLogs: [],
    birthYear: 2007,
    birthMonth: 9,
    habits: {},
    orders: [],
    audioVolumes: { rain: 0.45, pink: 0.35, waves: 0.4, cafe: 0.3 },
    usualWeight: 0.3,
    usualScore: 86,
    targetTier: '3.7',
  }
}

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultData()
    return mergeData(JSON.parse(raw) as Partial<AppData>)
  } catch {
    return defaultData()
  }
}

export function saveData(data: AppData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function mergeData(partial: Partial<AppData>): AppData {
  const base = defaultData()
  return {
    ...base,
    ...partial,
    version: 1,
    exams: Array.isArray(partial.exams) ? partial.exams : base.exams,
    courses: Array.isArray(partial.courses) ? partial.courses : base.courses,
    wrongBook: Array.isArray(partial.wrongBook) ? partial.wrongBook : base.wrongBook,
    flashProgress: partial.flashProgress ?? base.flashProgress,
    quizAttempts: Array.isArray(partial.quizAttempts) ? partial.quizAttempts : base.quizAttempts,
    favorites: Array.isArray(partial.favorites) ? partial.favorites : base.favorites,
    checkins: Array.isArray(partial.checkins) ? partial.checkins : base.checkins,
    pomodoro: { ...base.pomodoro, ...partial.pomodoro },
    focusLogs: Array.isArray(partial.focusLogs) ? partial.focusLogs : base.focusLogs,
    habits: partial.habits ?? base.habits,
    orders: Array.isArray(partial.orders) ? partial.orders : base.orders,
    audioVolumes: { ...base.audioVolumes, ...partial.audioVolumes },
  }
}

export function exportBackup(data: AppData): string {
  return JSON.stringify({ app: 'luojia-hub', exportedAt: new Date().toISOString(), data }, null, 2)
}

export function parseBackup(text: string): AppData {
  const parsed = JSON.parse(text) as { data?: Partial<AppData> } & Partial<AppData>
  const payload = parsed.data ?? parsed
  if (!payload || typeof payload !== 'object') {
    throw new Error('备份文件格式不正确')
  }
  return mergeData(payload)
}
