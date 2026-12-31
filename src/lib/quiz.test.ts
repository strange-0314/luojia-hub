import { describe, expect, it } from 'vitest'
import { QUESTIONS } from '../data/questions'
import { pickQuestions, scoreQuiz, upsertWrong } from './quiz'

describe('quiz scoring', () => {
  it('grades a paper and collects wrong ids', () => {
    const paper = QUESTIONS.slice(0, 3)
    const answers = {
      [paper[0].id]: paper[0].answer,
      [paper[1].id]: (paper[1].answer + 1) % 4,
      [paper[2].id]: paper[2].answer,
    }
    const result = scoreQuiz(paper, answers)
    expect(result.correct).toBe(2)
    expect(result.total).toBe(3)
    expect(result.wrongIds).toEqual([paper[1].id])
  })

  it('picks the requested count from a subject', () => {
    const picked = pickQuestions(QUESTIONS, 'calc', 5, () => 0.2)
    expect(picked).toHaveLength(5)
    expect(picked.every((q) => q.subject === 'calc')).toBe(true)
  })

  it('upserts wrong-book entries', () => {
    const once = upsertWrong([], 'calc-01', 0, '2026-12-31 10:00')
    const twice = upsertWrong(once, 'calc-01', 2, '2026-12-31 11:00')
    expect(twice).toHaveLength(1)
    expect(twice[0].chosen).toBe(2)
    expect(twice[0].mastered).toBe(false)
  })
})
