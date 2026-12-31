export type ThemeMode = 'light' | 'dark'

export type ModuleId = 'home' | 'gpa' | 'quiz' | 'campus' | 'focus' | 'settings'

export type SubjectId = 'calc' | 'la' | 'prob' | 'c' | 'mil' | 'eng'

export type CampusId = 'all' | 'arts' | 'eng' | 'info' | 'med'

export type SpotCategory =
  | 'landmark'
  | 'canteen'
  | 'offcampus'
  | 'study'
  | 'walk'

export type FlashRating = 'forgot' | 'fuzzy' | 'mastered'

export type Platform = '小红书' | '闲鱼'

export interface GpaBand {
  min: number
  max: number
  gpa: number
  grade: string
}

export interface ExamItem {
  id: string
  course: string
  date: string
  credits: number
  note: string
  time?: string
  completed: boolean
}

export interface CourseItem {
  id: string
  name: string
  credits: number
  score: number
  semester: string
}

export interface Question {
  id: string
  subject: SubjectId
  stem: string
  code?: string
  options: string[]
  answer: number
  explanation: string
  pitfall: string
}

export interface Flashcard {
  id: string
  subject: SubjectId
  front: string
  back: string
  tag: string
}

export interface WrongItem {
  questionId: string
  chosen: number
  at: string
  mastered: boolean
}

export interface FlashProgress {
  rating: FlashRating
  reviews: number
  updatedAt: string
}

export interface QuizAttempt {
  id: string
  subject: SubjectId | 'all'
  total: number
  correct: number
  at: string
}

export interface CampusSpot {
  id: string
  name: string
  campus: Exclude<CampusId, 'all'>
  category: SpotCategory
  summary: string
  tips: string
  tags: string[]
  food?: boolean
}

export interface SkuItem {
  sku: string
  name: string
  price: number
  pages: string
  dm_script: string
}

export interface OrderItem {
  id: string
  sku: string
  skuName: string
  platform: Platform
  price: number
  note: string
  at: string
}

export interface PomodoroSettings {
  focusMin: number
  breakMin: number
  preset: '25/5' | '50/10' | 'custom'
}

export interface AudioVolumes {
  rain: number
  pink: number
  waves: number
  cafe: number
}

export interface FocusLog {
  date: string
  minutes: number
  sessions: number
}

export interface AppData {
  version: 1
  theme: ThemeMode
  exams: ExamItem[]
  courses: CourseItem[]
  wrongBook: WrongItem[]
  flashProgress: Record<string, FlashProgress>
  quizAttempts: QuizAttempt[]
  favorites: string[]
  checkins: string[]
  pomodoro: PomodoroSettings
  focusLogs: FocusLog[]
  birthYear: number
  birthMonth: number
  habits: Record<string, string[]>
  orders: OrderItem[]
  audioVolumes: AudioVolumes
  usualWeight: number
  usualScore: number
  targetTier: TargetTier
}

export type TargetTier = '4.0' | '3.7' | '3.3' | '3.0' | 'pass'

export const SUBJECTS: { id: SubjectId; name: string; short: string }[] = [
  { id: 'calc', name: '高等数学 B1', short: '高数' },
  { id: 'la', name: '线性代数 A', short: '线代' },
  { id: 'prob', name: '概率论与数理统计', short: '概率' },
  { id: 'c', name: 'C 语言程序设计', short: 'C语言' },
  { id: 'mil', name: '军事理论与思政', short: '军理思政' },
  { id: 'eng', name: '大学英语核心句型/高频词', short: '英语' },
]

export const HABIT_DEFS = [
  { id: 'early', name: '早起' },
  { id: 'quiz', name: '刷题' },
  { id: 'words', name: '背单词' },
  { id: 'sport', name: '运动' },
  { id: 'read', name: '阅读' },
] as const

export const CAMPUS_LABEL: Record<Exclude<CampusId, 'all'>, string> = {
  arts: '文理学部',
  eng: '工学部',
  info: '信息学部',
  med: '医学部',
}

export const CATEGORY_LABEL: Record<SpotCategory, string> = {
  landmark: '必去地标',
  canteen: '食堂美食',
  offcampus: '校外平价干饭',
  study: '宝藏自习室',
  walk: '散步拍照路线',
}
