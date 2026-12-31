import { describe, expect, it } from 'vitest'
import { minFinalScore, scoreToGpa, weightedGpa } from './gpa'

describe('WHU GPA scale', () => {
  it('maps official segmented bands', () => {
    expect(scoreToGpa(100)).toBe(4.0)
    expect(scoreToGpa(90)).toBe(4.0)
    expect(scoreToGpa(89)).toBe(3.7)
    expect(scoreToGpa(85)).toBe(3.7)
    expect(scoreToGpa(84)).toBe(3.3)
    expect(scoreToGpa(82)).toBe(3.3)
    expect(scoreToGpa(81)).toBe(3.0)
    expect(scoreToGpa(78)).toBe(3.0)
    expect(scoreToGpa(77)).toBe(2.7)
    expect(scoreToGpa(75)).toBe(2.7)
    expect(scoreToGpa(74)).toBe(2.3)
    expect(scoreToGpa(72)).toBe(2.3)
    expect(scoreToGpa(71)).toBe(2.0)
    expect(scoreToGpa(68)).toBe(2.0)
    expect(scoreToGpa(67)).toBe(1.5)
    expect(scoreToGpa(64)).toBe(1.5)
    expect(scoreToGpa(63)).toBe(1.0)
    expect(scoreToGpa(60)).toBe(1.0)
    expect(scoreToGpa(59)).toBe(0)
  })

  it('computes credit-weighted GPA', () => {
    const gpa = weightedGpa([
      { credits: 5, score: 90 },
      { credits: 3, score: 85 },
      { credits: 2, score: 60 },
    ])
    expect(gpa).toBeCloseTo((4 * 5 + 3.7 * 3 + 1 * 2) / 10, 6)
  })
})

describe('target score reverse calculator', () => {
  it('computes the exact minimum final score', () => {
    const result = minFinalScore(86, 0.3, 85)
    expect(result.raw).toBeCloseTo((85 - 86 * 0.3) / 0.7, 6)
    expect(result.status).toBe('稳了')
  })

  it('marks impossible targets as over full marks', () => {
    const result = minFinalScore(50, 0.4, 90)
    expect(result.needed).toBeGreaterThan(100)
    expect(result.status).toBe('已超满分')
  })

  it('locks the target when usual score already secures it', () => {
    const result = minFinalScore(90, 0.7, 60)
    expect(result.needed).toBe(0)
    expect(result.status).toBe('稳了')
  })
})
