import { CAMPUS_TIPS, QUOTES } from '../data/seed'
import { FLASHCARDS } from '../data/flashcards'
import { daysUntil, formatCountdown, monthISO, todayISO } from '../lib/dates'
import { formatGpa, weightedGpa } from '../lib/gpa'
import { overallMastery } from '../lib/quiz'
import { revenueInMonth } from '../lib/revenue'
import { useAppState } from '../state/AppState'
import type { ModuleId } from '../types'

const JUMPS: { id: ModuleId; title: string; desc: string }[] = [
  { id: 'gpa', title: '绩点保分', desc: '武大 4.0 对照与期末反推' },
  { id: 'quiz', title: '刷题闪卡', desc: '六科题库、错题本、草稿板' },
  { id: 'campus', title: '校园干饭', desc: '四学部地标与今日吃什么' },
  { id: 'focus', title: '专注小店', desc: '番茄钟、4000 周、记账' },
  { id: 'settings', title: '备份设置', desc: '导出导入与深浅色' },
]

export function Dashboard({ onJump }: { onJump: (id: ModuleId) => void }) {
  const { data } = useAppState()
  const today = todayISO()
  const day = Number(today.slice(-2))
  const quote = QUOTES[day % QUOTES.length]
  const tip = CAMPUS_TIPS[day % CAMPUS_TIPS.length]
  const gpa = weightedGpa(data.courses)
  const focusToday = data.focusLogs.find((l) => l.date === today)?.minutes ?? 0
  const mastery = overallMastery(FLASHCARDS, data.flashProgress)
  const monthRevenue = revenueInMonth(data.orders, monthISO())
  const upcoming = [...data.exams]
    .filter((e) => !e.completed)
    .sort((a, b) => a.date.localeCompare(b.date))

  return (
    <div className="space-y-5">
      <header className="card overflow-hidden p-5 md:p-7">
        <p className="text-sm tracking-[0.2em] text-[var(--cherry)]">WUHAN UNIVERSITY · LUOJIA</p>
        <h1 className="mt-2 text-3xl font-bold md:text-4xl">珞珈百宝箱</h1>
        <p className="mt-2 max-w-2xl muted">期末倒计时、绩点推演、刷题记忆、校园干饭和专注记账，都放在这一只箱子里。</p>
      </header>

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Widget label="当前模拟 GPA" value={formatGpa(gpa)} hint={`${data.courses.length} 门课程加权`} />
        <Widget label="今日专注" value={`${focusToday} 分钟`} hint="番茄钟完成后自动累计" />
        <Widget label="闪卡掌握度" value={`${mastery}%`} hint="按科目自评「掌握」统计" />
        <Widget label="本月小店营收" value={`¥${monthRevenue.toFixed(2)}`} hint="小红书 / 闲鱼记一单" />
      </section>

      <section className="card p-5">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">期末倒计时驾驶舱</h2>
            <p className="muted text-sm">数据来自你的考试清单，可在绩点页同步查看课程学分。</p>
          </div>
          <button className="btn btn-ghost" type="button" onClick={() => onJump('gpa')}>
            去管考试
          </button>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {upcoming.length === 0 && <p className="muted">全部考试都已完成，去喝一杯桂园的热饮吧。</p>}
          {upcoming.map((exam) => {
            const days = daysUntil(exam.date)
            return (
              <article key={exam.id} className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold">{exam.course}</h3>
                    <p className="muted text-sm">
                      {exam.date}
                      {exam.time ? ` · ${exam.time}` : ''} · {exam.credits} 学分
                    </p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-sm ${days <= 3 ? 'bg-[var(--cherry-soft)] text-[var(--cherry)]' : 'bg-[var(--bg-soft)]'}`}>
                    {formatCountdown(exam.date)}
                  </span>
                </div>
                <p className="mt-2 text-sm">{exam.note}</p>
              </article>
            )
          })}
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-2">
        <article className="card p-5">
          <p className="text-sm text-[var(--gold)]">今日一句</p>
          <p className="mt-2 text-lg font-medium">{quote.text}</p>
          <p className="mt-2 muted text-sm">—— {quote.from}</p>
        </article>
        <article className="card p-5">
          <p className="text-sm text-[var(--gold)]">校园提示</p>
          <p className="mt-2 text-lg font-medium">{tip}</p>
        </article>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {JUMPS.map((item) => (
          <button key={item.id} className="card p-4 text-left transition hover:-translate-y-0.5" type="button" onClick={() => onJump(item.id)}>
            <strong>{item.title}</strong>
            <p className="mt-1 text-sm muted">{item.desc}</p>
          </button>
        ))}
      </section>
    </div>
  )
}

function Widget({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <article className="card p-4">
      <p className="text-sm muted">{label}</p>
      <p className="mt-2 text-2xl font-bold">{value}</p>
      <p className="mt-1 text-xs muted">{hint}</p>
    </article>
  )
}
