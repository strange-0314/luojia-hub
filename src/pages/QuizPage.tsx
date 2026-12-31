import { useMemo, useState } from 'react'
import { CodeBlock } from '../components/CodeBlock'
import { MathText } from '../components/MathText'
import { Scratchpad } from '../components/Scratchpad'
import { FLASHCARDS } from '../data/flashcards'
import { QUESTIONS } from '../data/questions'
import { nowStamp, uid } from '../lib/dates'
import { applyFlashRating, markWrongMastered, pickQuestions, scoreQuiz, subjectMastery, upsertWrong } from '../lib/quiz'
import { useAppState } from '../state/AppState'
import { SUBJECTS, type FlashRating, type Question, type SubjectId } from '../types'

type Mode = 'exam' | 'flash' | 'wrong'

export function QuizPage() {
  const { data, setData, toast } = useAppState()
  const [mode, setMode] = useState<Mode>('exam')
  const [subject, setSubject] = useState<SubjectId | 'all'>('all')
  const [count, setCount] = useState<5 | 10 | 20>(10)
  const [paper, setPaper] = useState<Question[] | null>(null)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [submitted, setSubmitted] = useState(false)
  const [scratch, setScratch] = useState(false)
  const [cardIndex, setCardIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)

  const cards = useMemo(
    () => (subject === 'all' ? FLASHCARDS : FLASHCARDS.filter((c) => c.subject === subject)),
    [subject],
  )
  const mastery = subjectMastery(FLASHCARDS, data.flashProgress)
  const currentCard = cards[cardIndex % Math.max(cards.length, 1)]

  const startExam = () => {
    const picked = pickQuestions(QUESTIONS, subject, count)
    if (picked.length === 0) {
      toast('该科目暂无题目')
      return
    }
    setPaper(picked)
    setAnswers({})
    setSubmitted(false)
  }

  const submitExam = () => {
    if (!paper) return
    const unanswered = paper.filter((q) => answers[q.id] === undefined)
    if (unanswered.length > 0) {
      toast(`还有 ${unanswered.length} 题未作答`)
      return
    }
    const result = scoreQuiz(paper, answers)
    const at = nowStamp()
    setData((prev) => {
      let book = prev.wrongBook
      for (const q of paper) {
        if (answers[q.id] !== q.answer) book = upsertWrong(book, q.id, answers[q.id], at)
      }
      return {
        ...prev,
        wrongBook: book,
        quizAttempts: [
          { id: uid('quiz'), subject, total: result.total, correct: result.correct, at },
          ...prev.quizAttempts,
        ].slice(0, 40),
      }
    })
    setSubmitted(true)
    toast(`得分 ${result.correct}/${result.total}`)
  }

  const rateCard = (rating: FlashRating) => {
    if (!currentCard) return
    setData((prev) => ({
      ...prev,
      flashProgress: applyFlashRating(prev.flashProgress, currentCard.id, rating, nowStamp()),
    }))
    setFlipped(false)
    setCardIndex((i) => (i + 1) % cards.length)
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">刷题与记忆闪卡</h1>
          <p className="mt-2 muted">内置 {QUESTIONS.length} 道六科题与 {FLASHCARDS.length} 张闪卡，公式由 KaTeX 渲染。</p>
        </div>
        <button className="btn btn-ghost" type="button" onClick={() => setScratch(true)}>打开草稿板</button>
      </header>

      <div className="flex flex-wrap gap-2">
        <button className={`chip ${mode === 'exam' ? 'active' : ''}`} type="button" onClick={() => setMode('exam')}>限时模考 / 刷题</button>
        <button className={`chip ${mode === 'flash' ? 'active' : ''}`} type="button" onClick={() => setMode('flash')}>艾宾浩斯闪卡</button>
        <button className={`chip ${mode === 'wrong' ? 'active' : ''}`} type="button" onClick={() => setMode('wrong')}>错题本</button>
      </div>

      <div className="flex flex-wrap gap-2">
        <button className={`chip ${subject === 'all' ? 'active' : ''}`} type="button" onClick={() => { setSubject('all'); setCardIndex(0) }}>全部科目</button>
        {SUBJECTS.map((s) => (
          <button key={s.id} className={`chip ${subject === s.id ? 'active' : ''}`} type="button" onClick={() => { setSubject(s.id); setCardIndex(0) }}>
            {s.short} · {mastery[s.id]}%
          </button>
        ))}
      </div>

      {mode === 'exam' && (
        <section className="card p-5">
          {!paper && (
            <div className="space-y-4">
              <p>选择科目与题量后开始。交卷后即时判分，错题自动进入错题本。</p>
              <div className="flex flex-wrap gap-2">
                {([5, 10, 20] as const).map((n) => (
                  <button key={n} className={`chip ${count === n ? 'active' : ''}`} type="button" onClick={() => setCount(n)}>{n} 题</button>
                ))}
              </div>
              <button className="btn" type="button" onClick={startExam}>开始刷题</button>
            </div>
          )}
          {paper && (
            <div className="space-y-5">
              {paper.map((q, idx) => (
                <QuestionCard
                  key={q.id}
                  index={idx}
                  question={q}
                  chosen={answers[q.id]}
                  submitted={submitted}
                  onChoose={(choice) => !submitted && setAnswers((prev) => ({ ...prev, [q.id]: choice }))}
                />
              ))}
              <div className="flex flex-wrap gap-2">
                {!submitted && <button className="btn" type="button" onClick={submitExam}>交卷判分</button>}
                <button className="btn btn-ghost" type="button" onClick={() => setPaper(null)}>返回选题</button>
              </div>
            </div>
          )}
        </section>
      )}

      {mode === 'flash' && currentCard && (
        <section className="space-y-4">
          <div className="flip-scene">
            <button className={`flip-card card w-full text-left ${flipped ? 'flipped' : ''}`} type="button" onClick={() => setFlipped((v) => !v)}>
              <div className="flip-face bg-[var(--bg-elev)]">
                <p className="text-sm text-[var(--cherry)]">{currentCard.tag} · 点击翻转</p>
                <div className="mt-4 text-2xl font-bold"><MathText text={currentCard.front} /></div>
              </div>
              <div className="flip-face flip-back bg-[var(--bg-soft)]">
                <p className="text-sm muted">背面</p>
                <div className="mt-4 text-lg"><MathText text={currentCard.back} /></div>
              </div>
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-cherry" type="button" onClick={() => rateCard('forgot')}>忘了</button>
            <button className="btn btn-ghost" type="button" onClick={() => rateCard('fuzzy')}>模糊</button>
            <button className="btn" type="button" onClick={() => rateCard('mastered')}>掌握</button>
          </div>
          <p className="muted text-sm">第 {cardIndex + 1} / {cards.length} 张 · 当前评级 {data.flashProgress[currentCard.id]?.rating ?? '未评'}</p>
        </section>
      )}

      {mode === 'wrong' && (
        <section className="space-y-3">
          {data.wrongBook.length === 0 && <article className="card p-5 muted">错题本还是空的。刷题交卷后，错题会自动出现在这里。</article>}
          {data.wrongBook.map((item) => {
            const q = QUESTIONS.find((question) => question.id === item.questionId)
            if (!q) return null
            return (
              <article key={item.questionId} className="card p-5">
                <div className="flex items-start justify-between gap-3">
                  <MathText text={q.stem} className="font-medium" />
                  <button
                    className={`chip ${item.mastered ? 'active' : ''}`}
                    type="button"
                    onClick={() => setData((prev) => ({ ...prev, wrongBook: markWrongMastered(prev.wrongBook, item.questionId, !item.mastered) }))}
                  >
                    {item.mastered ? '已掌握' : '标为掌握'}
                  </button>
                </div>
                {q.code && <div className="mt-3"><CodeBlock code={q.code} /></div>}
                <p className="mt-2 text-sm">你的答案：{q.options[item.chosen] ?? '未作答'} · 正确：{q.options[q.answer]}</p>
                <p className="mt-2 text-sm"><MathText text={q.explanation} /></p>
                <p className="mt-2 rounded-xl bg-[var(--cherry-soft)] p-3 text-sm">易错避坑：{q.pitfall}</p>
              </article>
            )
          })}
        </section>
      )}

      {scratch && <Scratchpad onClose={() => setScratch(false)} />}
    </div>
  )
}

function QuestionCard({
  index,
  question,
  chosen,
  submitted,
  onChoose,
}: {
  index: number
  question: Question
  chosen?: number
  submitted: boolean
  onChoose: (choice: number) => void
}) {
  return (
    <article className="rounded-2xl border border-[var(--line)] p-4">
      <p className="text-sm muted">第 {index + 1} 题</p>
      <div className="mt-1 font-medium"><MathText text={question.stem} /></div>
      {question.code && <div className="mt-3"><CodeBlock code={question.code} /></div>}
      <div className="mt-3 grid gap-2">
        {question.options.map((opt, i) => {
          const selected = chosen === i
          const correct = submitted && i === question.answer
          const wrong = submitted && selected && i !== question.answer
          return (
            <button
              key={opt}
              type="button"
              className={`rounded-xl border px-3 py-2 text-left ${selected ? 'border-[var(--pine)]' : 'border-[var(--line)]'}`}
              style={{
                background: correct ? 'color-mix(in srgb, var(--ok) 18%, transparent)' : wrong ? 'color-mix(in srgb, var(--danger) 16%, transparent)' : 'var(--bg)',
              }}
              onClick={() => onChoose(i)}
            >
              <MathText text={opt} />
            </button>
          )
        })}
      </div>
      {submitted && (
        <div className="mt-3 space-y-2 text-sm">
          <p><MathText text={question.explanation} /></p>
          <p className="rounded-xl bg-[var(--cherry-soft)] p-3">易错避坑：{question.pitfall}</p>
        </div>
      )}
    </article>
  )
}
