import { useMemo, useState } from 'react'
import { Modal } from '../components/Modal'
import { DEFAULT_SEMESTER } from '../data/seed'
import { uid } from '../lib/dates'
import {
  TARGET_LABEL,
  TARGET_MIN_SCORE,
  WHU_GPA_SCALE,
  courseContributions,
  formatGpa,
  formatScore,
  minFinalScore,
  scoreToGpa,
  scoreToGrade,
  weightedGpa,
} from '../lib/gpa'
import { useAppState } from '../state/AppState'
import type { CourseItem, ExamItem, TargetTier } from '../types'

export function GpaPage() {
  const { data, setData, toast } = useAppState()
  const semesters = useMemo(() => {
    const set = new Set(data.courses.map((c) => c.semester))
    return ['全部', ...set]
  }, [data.courses])
  const [semester, setSemester] = useState('全部')
  const visible = semester === '全部' ? data.courses : data.courses.filter((c) => c.semester === semester)
  const gpa = weightedGpa(visible)
  const contrib = courseContributions(visible)
  const [whatIfId, setWhatIfId] = useState(visible[0]?.id ?? '')
  const [whatIfScore, setWhatIfScore] = useState(visible[0]?.score ?? 80)
  const simulated = visible.map((c) => (c.id === whatIfId ? { ...c, score: whatIfScore } : c))
  const simGpa = weightedGpa(simulated)
  const target = minFinalScore(data.usualScore, data.usualWeight, TARGET_MIN_SCORE[data.targetTier])

  const [courseModal, setCourseModal] = useState<CourseItem | null>(null)
  const [examModal, setExamModal] = useState<ExamItem | null>(null)

  const saveCourse = (course: CourseItem) => {
    setData((prev) => {
      const exists = prev.courses.some((c) => c.id === course.id)
      return {
        ...prev,
        courses: exists ? prev.courses.map((c) => (c.id === course.id ? course : c)) : [...prev.courses, course],
      }
    })
    setCourseModal(null)
    toast('课程已保存')
  }

  const saveExam = (exam: ExamItem) => {
    setData((prev) => {
      const exists = prev.exams.some((e) => e.id === exam.id)
      return {
        ...prev,
        exams: exists ? prev.exams.map((e) => (e.id === exam.id ? exam : e)) : [...prev.exams, exam],
      }
    })
    setExamModal(null)
    toast('考试已保存')
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-bold">武大 GPA 与期末保分</h1>
        <p className="mt-2 muted">按《武汉大学本科生学籍管理规定》第二十一条的分段绩点实时计算。</p>
      </header>

      <section className="grid gap-3 lg:grid-cols-3">
        <article className="card p-5 lg:col-span-1">
          <p className="muted text-sm">当前加权 GPA</p>
          <p className="mt-2 text-4xl font-bold">{formatGpa(gpa)}</p>
          <p className="mt-2 text-sm">学分合计 {visible.reduce((s, c) => s + c.credits, 0)}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {semesters.map((s) => (
              <button key={s} className={`chip ${semester === s ? 'active' : ''}`} type="button" onClick={() => setSemester(s)}>
                {s}
              </button>
            ))}
          </div>
        </article>
        <article className="card p-5 lg:col-span-2">
          <h2 className="font-bold">武大 4.0 分段对照</h2>
          <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-5">
            {WHU_GPA_SCALE.map((band) => (
              <div key={band.grade} className="rounded-xl bg-[var(--bg)] px-3 py-2 text-sm">
                <strong>{band.min}–{band.max}</strong>
                <div className="muted">{band.gpa.toFixed(1)} · {band.grade}</div>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold">课程成绩</h2>
          <button
            className="btn"
            type="button"
            onClick={() =>
              setCourseModal({
                id: uid('course'),
                name: '',
                credits: 2,
                score: 80,
                semester: semester === '全部' ? DEFAULT_SEMESTER : semester,
              })
            }
          >
            添加课程
          </button>
        </div>
        <div className="grid gap-3 md:hidden">
          {visible.map((course) => (
            <article key={course.id} className="rounded-2xl border border-[var(--line)] p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold">{course.name}</h3>
                  <p className="text-sm muted">{course.semester} · {course.credits} 学分</p>
                </div>
                <strong>{course.score} · {scoreToGpa(course.score).toFixed(1)}</strong>
              </div>
              <div className="mt-3 flex gap-2">
                <button className="chip" type="button" onClick={() => setCourseModal(course)}>编辑</button>
                <button
                  className="chip"
                  type="button"
                  onClick={() => {
                    setData((prev) => ({ ...prev, courses: prev.courses.filter((c) => c.id !== course.id) }))
                    toast('课程已删除')
                  }}
                >
                  删除
                </button>
              </div>
            </article>
          ))}
        </div>
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="muted">
              <tr>
                <th className="py-2">课程</th>
                <th>学期</th>
                <th>学分</th>
                <th>成绩</th>
                <th>绩点</th>
                <th>等级</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {visible.map((course) => (
                <tr key={course.id} className="border-t border-[var(--line)]">
                  <td className="py-3 font-medium">{course.name}</td>
                  <td>{course.semester}</td>
                  <td>{course.credits}</td>
                  <td>{course.score}</td>
                  <td>{scoreToGpa(course.score).toFixed(1)}</td>
                  <td>{scoreToGrade(course.score)}</td>
                  <td className="space-x-2 text-right">
                    <button className="chip" type="button" onClick={() => setCourseModal(course)}>编辑</button>
                    <button
                      className="chip"
                      type="button"
                      onClick={() => {
                        setData((prev) => ({ ...prev, courses: prev.courses.filter((c) => c.id !== course.id) }))
                        toast('课程已删除')
                      }}
                    >
                      删除
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-3 lg:grid-cols-2">
        <article className="card p-5">
          <h2 className="text-xl font-bold">期末保分反推器</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="text-sm">
              平时成绩占比
              <input
                className="field mt-1"
                type="number"
                min={0}
                max={100}
                value={Math.round(data.usualWeight * 100)}
                onChange={(e) => setData((prev) => ({ ...prev, usualWeight: Number(e.target.value) / 100 }))}
              />
            </label>
            <label className="text-sm">
              平时成绩
              <input
                className="field mt-1"
                type="number"
                min={0}
                max={100}
                value={data.usualScore}
                onChange={(e) => setData((prev) => ({ ...prev, usualScore: Number(e.target.value) }))}
              />
            </label>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {(Object.keys(TARGET_LABEL) as TargetTier[]).map((tier) => (
              <button
                key={tier}
                className={`chip ${data.targetTier === tier ? 'active' : ''}`}
                type="button"
                onClick={() => setData((prev) => ({ ...prev, targetTier: tier }))}
              >
                {TARGET_LABEL[tier]}
              </button>
            ))}
          </div>
          <div className="mt-5 rounded-2xl bg-[var(--bg)] p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm muted">期末最低需要</p>
              <StatusBadge status={target.status} />
            </div>
            <p className="mt-2 text-4xl font-bold">
              {target.status === '已超满分' ? '超过 100' : formatScore(target.needed)}
            </p>
            <p className="mt-2 text-sm muted">
              若期末考满分，综合成绩约为 {formatScore(target.compositeIfFull)}。公式：期末 = (目标分 − 平时分 × 平时占比) ÷ 期末占比。
            </p>
          </div>
        </article>

        <article className="card p-5">
          <h2 className="text-xl font-bold">学分绩贡献与 What-if</h2>
          <div className="mt-3 space-y-2">
            {contrib.map((item, i) => (
              <div key={item.id}>
                <div className="mb-1 flex justify-between gap-2 text-sm">
                  <span>{item.name}</span>
                  <span className="muted">{item.gpa.toFixed(1)} · {(item.share * 100).toFixed(0)}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-[var(--bg-soft)]">
                  <div
                    className="h-2.5 rounded-full"
                    style={{ width: `${Math.max(4, item.share * 100)}%`, background: i % 2 ? 'var(--cherry)' : 'var(--pine)' }}
                  />
                </div>
              </div>
            ))}
          </div>
          <label className="mt-3 block text-sm">
            选择课程做假设
            <select
              className="field mt-1"
              value={whatIfId}
              onChange={(e) => {
                const id = e.target.value
                setWhatIfId(id)
                const found = visible.find((c) => c.id === id)
                if (found) setWhatIfScore(found.score)
              }}
            >
              {visible.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>
          <label className="mt-3 block text-sm">
            假设成绩 {whatIfScore}
            <input
              className="mt-2 w-full"
              type="range"
              min={0}
              max={100}
              value={whatIfScore}
              onChange={(e) => setWhatIfScore(Number(e.target.value))}
            />
          </label>
          <p className="mt-2">假设后 GPA：<strong>{formatGpa(simGpa)}</strong>（当前 {formatGpa(gpa)}）</p>
        </article>
      </section>

      <section className="card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold">考试清单</h2>
          <button
            className="btn"
            type="button"
            onClick={() =>
              setExamModal({
                id: uid('exam'),
                course: '',
                date: '2027-01-20',
                credits: 2,
                note: '',
                completed: false,
              })
            }
          >
            添加考试
          </button>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {data.exams.map((exam) => (
            <article key={exam.id} className="rounded-2xl border border-[var(--line)] p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold">{exam.course}</h3>
                  <p className="text-sm muted">{exam.date} · {exam.credits} 学分</p>
                </div>
                <label className="text-sm">
                  <input
                    type="checkbox"
                    checked={exam.completed}
                    onChange={(e) =>
                      setData((prev) => ({
                        ...prev,
                        exams: prev.exams.map((item) => (item.id === exam.id ? { ...item, completed: e.target.checked } : item)),
                      }))
                    }
                  />{' '}
                  已完成
                </label>
              </div>
              <p className="mt-2 text-sm">{exam.note}</p>
              <div className="mt-3 flex gap-2">
                <button className="chip" type="button" onClick={() => setExamModal(exam)}>编辑</button>
                <button
                  className="chip"
                  type="button"
                  onClick={() => {
                    setData((prev) => ({ ...prev, exams: prev.exams.filter((item) => item.id !== exam.id) }))
                    toast('考试已删除')
                  }}
                >
                  删除
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {courseModal && <CourseEditor initial={courseModal} onClose={() => setCourseModal(null)} onSave={saveCourse} />}
      {examModal && <ExamEditor initial={examModal} onClose={() => setExamModal(null)} onSave={saveExam} />}
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const color = status === '已超满分' ? 'var(--danger)' : status === '冲一把' ? 'var(--warn)' : 'var(--ok)'
  return (
    <span className="rounded-full px-3 py-1 text-sm font-medium" style={{ background: 'var(--bg-soft)', color }}>
      {status}
    </span>
  )
}

function CourseEditor({
  initial,
  onClose,
  onSave,
}: {
  initial: CourseItem
  onClose: () => void
  onSave: (course: CourseItem) => void
}) {
  const [form, setForm] = useState(initial)
  return (
    <Modal title="编辑课程" onClose={onClose}>
      <div className="grid gap-3">
        <input className="field" placeholder="课程名" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input className="field" placeholder="学期，如 2026-2027-1" value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} />
        <input className="field" type="number" min={0.5} step={0.5} value={form.credits} onChange={(e) => setForm({ ...form, credits: Number(e.target.value) })} />
        <input className="field" type="number" min={0} max={100} value={form.score} onChange={(e) => setForm({ ...form, score: Number(e.target.value) })} />
        <button className="btn" type="button" onClick={() => form.name.trim() && onSave(form)}>保存</button>
      </div>
    </Modal>
  )
}

function ExamEditor({
  initial,
  onClose,
  onSave,
}: {
  initial: ExamItem
  onClose: () => void
  onSave: (exam: ExamItem) => void
}) {
  const [form, setForm] = useState(initial)
  return (
    <Modal title="编辑考试" onClose={onClose}>
      <div className="grid gap-3">
        <input className="field" placeholder="课程名" value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} />
        <input className="field" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
        <input className="field" placeholder="时间，如 08:30-10:30" value={form.time ?? ''} onChange={(e) => setForm({ ...form, time: e.target.value })} />
        <input className="field" type="number" value={form.credits} onChange={(e) => setForm({ ...form, credits: Number(e.target.value) })} />
        <textarea className="field" rows={3} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
        <button className="btn" type="button" onClick={() => form.course.trim() && onSave(form)}>保存</button>
      </div>
    </Modal>
  )
}
