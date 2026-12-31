import type { FlashProgress, FlashRating, Question, SubjectId, WrongItem } from '../types'

export function gradeAnswer(question: Question, chosen: number): boolean {
  return chosen === question.answer
}

export function scoreQuiz(
  questions: Question[],
  answers: Record<string, number>,
): { correct: number; total: number; wrongIds: string[] } {
  const wrongIds: string[] = []
  let correct = 0
  for (const q of questions) {
    const chosen = answers[q.id]
    if (chosen === q.answer) correct += 1
    else wrongIds.push(q.id)
  }
  return { correct, total: questions.length, wrongIds }
}

export function pickQuestions(
  bank: Question[],
  subject: SubjectId | 'all',
  count: number,
  rng: () => number = Math.random,
): Question[] {
  const pool = subject === 'all' ? [...bank] : bank.filter((q) => q.subject === subject)
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1))
    const tmp = pool[i]
    pool[i] = pool[j]
    pool[j] = tmp
  }
  return pool.slice(0, Math.min(count, pool.length))
}

export function upsertWrong(
  book: WrongItem[],
  questionId: string,
  chosen: number,
  at: string,
): WrongItem[] {
  const existing = book.find((item) => item.questionId === questionId)
  if (!existing) {
    return [...book, { questionId, chosen, at, mastered: false }]
  }
  return book.map((item) =>
    item.questionId === questionId ? { ...item, chosen, at, mastered: false } : item,
  )
}

export function markWrongMastered(book: WrongItem[], questionId: string, mastered: boolean): WrongItem[] {
  return book.map((item) => (item.questionId === questionId ? { ...item, mastered } : item))
}

export function masteryPercent(
  cardIds: string[],
  progress: Record<string, FlashProgress>,
): number {
  if (cardIds.length === 0) return 0
  const mastered = cardIds.filter((id) => progress[id]?.rating === 'mastered').length
  return Math.round((mastered / cardIds.length) * 100)
}

export function applyFlashRating(
  progress: Record<string, FlashProgress>,
  cardId: string,
  rating: FlashRating,
  at: string,
): Record<string, FlashProgress> {
  const prev = progress[cardId]
  return {
    ...progress,
    [cardId]: {
      rating,
      reviews: (prev?.reviews ?? 0) + 1,
      updatedAt: at,
    },
  }
}

export function subjectMastery(
  cards: { id: string; subject: SubjectId }[],
  progress: Record<string, FlashProgress>,
): Record<SubjectId, number> {
  const subjects: SubjectId[] = ['calc', 'la', 'prob', 'c', 'mil', 'eng']
  const result = {} as Record<SubjectId, number>
  for (const subject of subjects) {
    const ids = cards.filter((c) => c.subject === subject).map((c) => c.id)
    result[subject] = masteryPercent(ids, progress)
  }
  return result
}

export function overallMastery(
  cards: { id: string; subject: SubjectId }[],
  progress: Record<string, FlashProgress>,
): number {
  return masteryPercent(
    cards.map((c) => c.id),
    progress,
  )
}
