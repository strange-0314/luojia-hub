import { useEffect, useMemo, useRef, useState } from 'react'
import { SALES_CATALOG } from '../data/seed'
import { soundscape, type SoundId } from '../lib/audio'
import { todayISO, uid, nowStamp } from '../lib/dates'
import { heatmapDays, LIFE_WEEKS, universityWindow, weeksLived } from '../lib/life'
import { ordersToCsv, revenueOnDate, skuSales, totalRevenue } from '../lib/revenue'
import { useAppState } from '../state/AppState'
import { HABIT_DEFS, type Platform } from '../types'

const SOUNDS: { id: SoundId; name: string }[] = [
  { id: 'rain', name: '雨声 Rain' },
  { id: 'pink', name: '粉红噪音 Library' },
  { id: 'waves', name: '海浪 / 东湖微风' },
  { id: 'cafe', name: '咖啡馆低频暖音' },
]

export function FocusPage() {
  const { data, setData, toast } = useAppState()
  const today = todayISO()
  const [mode, setMode] = useState<'focus' | 'break'>('focus')
  const totalSec = (mode === 'focus' ? data.pomodoro.focusMin : data.pomodoro.breakMin) * 60
  const [left, setLeft] = useState(totalSec)
  const [running, setRunning] = useState(false)
  const [playing, setPlaying] = useState<Record<SoundId, boolean>>({ rain: false, pink: false, waves: false, cafe: false })
  const tickRef = useRef<number | null>(null)
  const modeRef = useRef(mode)
  modeRef.current = mode

  const completeSession = () => {
    setRunning(false)
    if (modeRef.current === 'focus') {
      setData((prev) => {
        const logs = [...prev.focusLogs]
        const idx = logs.findIndex((l) => l.date === today)
        if (idx >= 0) logs[idx] = { ...logs[idx], minutes: logs[idx].minutes + prev.pomodoro.focusMin, sessions: logs[idx].sessions + 1 }
        else logs.push({ date: today, minutes: prev.pomodoro.focusMin, sessions: 1 })
        return { ...prev, focusLogs: logs }
      })
      toast('专注完成，休息一下')
      setMode('break')
    } else {
      toast('休息结束，可以开始下一轮')
      setMode('focus')
    }
  }
  const completeRef = useRef(completeSession)
  completeRef.current = completeSession

  useEffect(() => {
    setLeft((mode === 'focus' ? data.pomodoro.focusMin : data.pomodoro.breakMin) * 60)
    setRunning(false)
  }, [data.pomodoro.focusMin, data.pomodoro.breakMin, mode])

  useEffect(() => {
    if (!running) return
    tickRef.current = window.setInterval(() => {
      setLeft((prev) => {
        if (prev <= 1) {
          window.setTimeout(() => completeRef.current(), 0)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => {
      if (tickRef.current) window.clearInterval(tickRef.current)
    }
  }, [running])

  useEffect(() => () => soundscape.stopAll(), [])

  const progress = totalSec === 0 ? 0 : 1 - left / totalSec
  const radius = 54
  const circ = 2 * Math.PI * radius

  const toggleSound = async (id: SoundId) => {
    const next = !playing[id]
    try {
      await soundscape.setPlaying(id, next, data.audioVolumes[id])
      setPlaying((prev) => ({ ...prev, [id]: next }))
    } catch {
      toast('当前浏览器无法播放白噪音')
    }
  }

  const lived = weeksLived(data.birthYear, data.birthMonth)
  const uni = universityWindow(data.birthYear, data.birthMonth)
  const days = heatmapDays(119)
  const sales = skuSales(data.orders)
  const maxSale = Math.max(1, ...sales.map((s) => s.revenue))

  const [sku, setSku] = useState(SALES_CATALOG[0].sku)
  const [platform, setPlatform] = useState<Platform>('小红书')
  const [price, setPrice] = useState(SALES_CATALOG[0].price)
  const [note, setNote] = useState('')

  const selectedSku = SALES_CATALOG.find((s) => s.sku === sku) ?? SALES_CATALOG[0]

  const addOrder = () => {
    setData((prev) => ({
      ...prev,
      orders: [
        {
          id: uid('order'),
          sku: selectedSku.sku,
          skuName: selectedSku.name,
          platform,
          price: Number(price) || selectedSku.price,
          note,
          at: nowStamp(),
        },
        ...prev.orders,
      ],
    }))
    setNote('')
    toast('已记一单')
  }

  const copyScript = async (text: string) => {
    const ok = await copyText(text)
    toast(ok ? '合规私信话术已复制' : '复制失败，请手动选择文本')
  }

  const exportCsv = () => {
    const blob = new Blob([ordersToCsv(data.orders)], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `luojia-orders-${today}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast('订单 CSV 已导出')
  }

  const todayHabits = data.habits[today] ?? []

  const weekCells = useMemo(() => Array.from({ length: LIFE_WEEKS }, (_, i) => i), [])

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-bold">专注工作台 · 人生 4000 周 · 小店看板</h1>
        <p className="mt-2 muted">番茄钟、程序化白噪音、习惯热力图和资料小店记账都在这一页。</p>
      </header>

      <section className="grid gap-3 lg:grid-cols-2">
        <article className="card p-5">
          <h2 className="text-xl font-bold">番茄专注钟</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className={`chip ${data.pomodoro.preset === '25/5' ? 'active' : ''}`} type="button" onClick={() => setData((p) => ({ ...p, pomodoro: { focusMin: 25, breakMin: 5, preset: '25/5' } }))}>25 / 5</button>
            <button className={`chip ${data.pomodoro.preset === '50/10' ? 'active' : ''}`} type="button" onClick={() => setData((p) => ({ ...p, pomodoro: { focusMin: 50, breakMin: 10, preset: '50/10' } }))}>50 / 10</button>
            <button className={`chip ${data.pomodoro.preset === 'custom' ? 'active' : ''}`} type="button" onClick={() => setData((p) => ({ ...p, pomodoro: { ...p.pomodoro, preset: 'custom' } }))}>自定义</button>
          </div>
          {data.pomodoro.preset === 'custom' && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <input className="field" type="number" min={1} value={data.pomodoro.focusMin} onChange={(e) => setData((p) => ({ ...p, pomodoro: { ...p.pomodoro, focusMin: Number(e.target.value) || 1 } }))} />
              <input className="field" type="number" min={1} value={data.pomodoro.breakMin} onChange={(e) => setData((p) => ({ ...p, pomodoro: { ...p.pomodoro, breakMin: Number(e.target.value) || 1 } }))} />
            </div>
          )}
          <div className="mt-5 flex flex-col items-center">
            <div className="relative h-40 w-40">
              <svg width="160" height="160" className="progress-ring">
                <circle cx="80" cy="80" r={radius} stroke="var(--line)" strokeWidth="10" fill="none" />
                <circle cx="80" cy="80" r={radius} stroke="var(--cherry)" strokeWidth="10" fill="none" strokeDasharray={circ} strokeDashoffset={circ * (1 - progress)} strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-3xl font-bold">{formatTime(left)}</p>
                <p className="text-sm muted">{mode === 'focus' ? '专注中' : '休息中'}</p>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <button className="btn" type="button" onClick={() => setRunning((v) => !v)}>{running ? '暂停' : '开始'}</button>
              <button className="btn btn-ghost" type="button" onClick={() => { setRunning(false); setLeft(totalSec) }}>重置</button>
            </div>
          </div>
        </article>

        <article className="card p-5">
          <h2 className="text-xl font-bold">Web Audio 白噪音</h2>
          <p className="mt-1 text-sm muted">全部由浏览器实时合成，不依赖外部音频文件。</p>
          <div className="mt-4 space-y-3">
            {SOUNDS.map((sound) => (
              <div key={sound.id} className="rounded-2xl bg-[var(--bg)] p-3">
                <div className="flex items-center justify-between gap-2">
                  <strong>{sound.name}</strong>
                  <button className={`chip ${playing[sound.id] ? 'active' : ''}`} type="button" onClick={() => void toggleSound(sound.id)}>
                    {playing[sound.id] ? '关闭' : '开启'}
                  </button>
                </div>
                <input
                  className="mt-2 w-full"
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={data.audioVolumes[sound.id]}
                  onChange={(e) => {
                    const volume = Number(e.target.value)
                    setData((p) => ({ ...p, audioVolumes: { ...p.audioVolumes, [sound.id]: volume } }))
                    soundscape.setVolume(sound.id, volume)
                  }}
                />
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="card p-5">
        <h2 className="text-xl font-bold">人生 4000 周</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <label className="text-sm">出生年<input className="field mt-1" type="number" value={data.birthYear} onChange={(e) => setData((p) => ({ ...p, birthYear: Number(e.target.value) }))} /></label>
          <label className="text-sm">出生月<input className="field mt-1" type="number" min={1} max={12} value={data.birthMonth} onChange={(e) => setData((p) => ({ ...p, birthMonth: Number(e.target.value) }))} /></label>
        </div>
        <p className="mt-3 text-sm muted">已度过 {lived} 周 · 当前第 {Math.min(LIFE_WEEKS, lived + 1)} 周 · 剩余 {Math.max(0, LIFE_WEEKS - lived)} 周 · 大学四年窗口约第 {uni.start + 1}–{uni.end + 1} 周</p>
        <div className="life-grid mt-3">
          {weekCells.map((week) => {
            let bg = 'var(--bg-soft)'
            if (week < lived) bg = 'var(--pine)'
            if (week === lived) bg = 'var(--cherry)'
            if (week >= uni.start && week <= uni.end && week >= lived) bg = 'var(--gold)'
            if (week >= uni.start && week <= uni.end && week < lived) bg = 'color-mix(in srgb, var(--pine) 70%, var(--gold))'
            return <span key={week} title={`第 ${week + 1} 周`} style={{ background: bg, aspectRatio: '1', borderRadius: 2 }} />
          })}
        </div>
      </section>

      <section className="card p-5">
        <h2 className="text-xl font-bold">每日习惯热力图</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {HABIT_DEFS.map((habit) => (
            <button
              key={habit.id}
              className={`chip ${todayHabits.includes(habit.id) ? 'active' : ''}`}
              type="button"
              onClick={() =>
                setData((prev) => {
                  const current = prev.habits[today] ?? []
                  const next = current.includes(habit.id) ? current.filter((id) => id !== habit.id) : [...current, habit.id]
                  return { ...prev, habits: { ...prev.habits, [today]: next } }
                })
              }
            >
              {habit.name}
            </button>
          ))}
        </div>
        <div className="heat-grid mt-4">
          {days.map((day) => {
            const n = data.habits[day]?.length ?? 0
            const opacity = n === 0 ? 0.18 : 0.25 + n * 0.15
            return <span key={day} title={`${day} · ${n} 项`} style={{ background: `color-mix(in srgb, var(--pine) ${Math.round(opacity * 100)}%, var(--bg-soft))`, aspectRatio: '1', borderRadius: 4 }} />
          })}
        </div>
      </section>

      <section className="card p-5">
        <h2 className="text-xl font-bold">小红书 / 闲鱼资料小店</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-4">
          <Stat label="总营收" value={`¥${totalRevenue(data.orders).toFixed(2)}`} />
          <Stat label="今日营收" value={`¥${revenueOnDate(data.orders, today).toFixed(2)}`} />
          <Stat label="订单数" value={`${data.orders.length}`} />
          <Stat label="在售 SKU" value={`${SALES_CATALOG.length}`} />
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl bg-[var(--bg)] p-4">
            <h3 className="font-bold">记一单</h3>
            <select className="field mt-2" value={sku} onChange={(e) => { setSku(e.target.value); const found = SALES_CATALOG.find((s) => s.sku === e.target.value); if (found) setPrice(found.price) }}>
              {SALES_CATALOG.map((item) => <option key={item.sku} value={item.sku}>{item.name} · ¥{item.price}</option>)}
            </select>
            <div className="mt-2 flex gap-2">
              {(['小红书', '闲鱼'] as Platform[]).map((p) => (
                <button key={p} className={`chip ${platform === p ? 'active' : ''}`} type="button" onClick={() => setPlatform(p)}>{p}</button>
              ))}
            </div>
            <input className="field mt-2" type="number" step="0.1" value={price} onChange={(e) => setPrice(Number(e.target.value))} />
            <input className="field mt-2" placeholder="备注，可选" value={note} onChange={(e) => setNote(e.target.value)} />
            <button className="btn mt-3" type="button" onClick={addOrder}>记一单</button>
          </div>
          <div className="rounded-2xl bg-[var(--bg)] p-4">
            <h3 className="font-bold">SKU 销售</h3>
            <div className="mt-3 space-y-2">
              {sales.length === 0 && <p className="text-sm muted">还没有订单，记一单后这里会出现柱状图。</p>}
              {sales.map((item) => (
                <div key={item.sku}>
                  <div className="flex justify-between text-sm"><span>{item.name}</span><span>¥{item.revenue.toFixed(2)} · {item.count} 单</span></div>
                  <div className="mt-1 h-2 rounded-full bg-[var(--bg-soft)]"><div className="h-2 rounded-full bg-[var(--pine)]" style={{ width: `${(item.revenue / maxSale) * 100}%` }} /></div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          {SALES_CATALOG.map((item) => (
            <article key={item.sku} className="rounded-2xl border border-[var(--line)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <strong>{item.name}</strong>
                  <p className="text-sm muted">{item.pages} · 建议价 ¥{item.price}</p>
                </div>
                <button className="btn btn-ghost" type="button" onClick={() => void copyScript(item.dm_script)}>一键复制合规私信话术</button>
              </div>
              <p className="mt-2 text-sm">{item.dm_script}</p>
            </article>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold">订单历史</h3>
          <button className="btn btn-ghost" type="button" onClick={exportCsv}>导出 CSV</button>
        </div>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="muted"><tr><th className="py-2">时间</th><th>商品</th><th>平台</th><th>金额</th><th>备注</th><th></th></tr></thead>
            <tbody>
              {data.orders.map((order) => (
                <tr key={order.id} className="border-t border-[var(--line)]">
                  <td className="py-2">{order.at}</td>
                  <td>{order.skuName}</td>
                  <td>{order.platform}</td>
                  <td>¥{order.price.toFixed(2)}</td>
                  <td>{order.note}</td>
                  <td><button className="chip" type="button" onClick={() => setData((p) => ({ ...p, orders: p.orders.filter((o) => o.id !== order.id) }))}>删除</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-[var(--bg)] p-3">
      <p className="text-sm muted">{label}</p>
      <p className="text-xl font-bold">{value}</p>
    </div>
  )
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* fall through to execCommand */
  }
  const area = document.createElement('textarea')
  area.value = text
  area.setAttribute('readonly', '')
  area.style.position = 'fixed'
  area.style.left = '-9999px'
  document.body.appendChild(area)
  area.select()
  const ok = document.execCommand('copy')
  area.remove()
  return ok
}
