import { useMemo, useState } from 'react'
import { CAMPUS_SPOTS } from '../data/campus'
import { useAppState } from '../state/AppState'
import { CAMPUS_LABEL, CATEGORY_LABEL, type CampusId, type SpotCategory } from '../types'

export function CampusPage() {
  const { data, setData, toast } = useAppState()
  const [campus, setCampus] = useState<CampusId>('all')
  const [category, setCategory] = useState<SpotCategory | 'all'>('all')
  const [query, setQuery] = useState('')
  const [spinning, setSpinning] = useState(false)
  const [angle, setAngle] = useState(0)
  const [picked, setPicked] = useState<string>('')

  const foods = CAMPUS_SPOTS.filter((s) => s.food)
  const filtered = useMemo(() => {
    return CAMPUS_SPOTS.filter((spot) => {
      if (campus !== 'all' && spot.campus !== campus) return false
      if (category !== 'all' && spot.category !== category) return false
      const q = query.trim()
      if (!q) return true
      return `${spot.name}${spot.summary}${spot.tips}${spot.tags.join('')}`.includes(q)
    })
  }, [campus, category, query])

  const spin = () => {
    if (spinning || foods.length === 0) return
    setSpinning(true)
    const index = Math.floor(Math.random() * foods.length)
    const extra = 360 * 5 + (360 - (index * 360) / foods.length)
    setAngle((prev) => prev + extra)
    window.setTimeout(() => {
      setPicked(foods[index].name)
      setSpinning(false)
      toast(`今日吃：${foods[index].name}`)
    }, 2400)
  }

  const toggleFav = (id: string) => {
    setData((prev) => ({
      ...prev,
      favorites: prev.favorites.includes(id) ? prev.favorites.filter((x) => x !== id) : [...prev.favorites, id],
    }))
  }

  const toggleCheck = (id: string) => {
    setData((prev) => ({
      ...prev,
      checkins: prev.checkins.includes(id) ? prev.checkins.filter((x) => x !== id) : [...prev.checkins, id],
    }))
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-bold">珞珈山校园探索与干饭指南</h1>
        <p className="mt-2 muted">文理、工学、信息、医学四学部，地标、食堂、校外平价、自习室和散步线一次查清。</p>
      </header>

      <section className="card grid gap-4 p-5 md:grid-cols-[220px_1fr]">
        <div className="flex flex-col items-center">
          <div className="relative h-44 w-44">
            <div
              className="spinner-wheel h-full w-full rounded-full border-8 border-[var(--pine)]"
              style={{
                transform: `rotate(${angle}deg)`,
                background: `conic-gradient(${foods.map((_, i) => `${i % 2 ? 'var(--cherry-soft)' : 'var(--bg-soft)'} ${(i * 100) / foods.length}% ${((i + 1) * 100) / foods.length}%`).join(',')})`,
              }}
            />
            <div className="absolute left-1/2 top-0 h-0 w-0 -translate-x-1/2 border-x-8 border-t-[14px] border-x-transparent border-t-[var(--cherry)]" />
          </div>
          <button className="btn mt-4" type="button" onClick={spin} disabled={spinning}>
            {spinning ? '转盘旋转中…' : '今日吃什么'}
          </button>
          {picked && <p className="mt-2 text-center font-medium">推荐：{picked}</p>}
        </div>
        <div>
          <h2 className="text-xl font-bold">武大打卡清单</h2>
          <p className="mt-1 text-sm muted">已打卡 {data.checkins.length} / {CAMPUS_SPOTS.length} · 收藏 {data.favorites.length}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {CAMPUS_SPOTS.slice(0, 12).map((spot) => (
              <button key={spot.id} className={`chip ${data.checkins.includes(spot.id) ? 'active' : ''}`} type="button" onClick={() => toggleCheck(spot.id)}>
                {spot.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="flex flex-wrap gap-2">
        {(['all', 'arts', 'eng', 'info', 'med'] as CampusId[]).map((id) => (
          <button key={id} className={`chip ${campus === id ? 'active' : ''}`} type="button" onClick={() => setCampus(id)}>
            {id === 'all' ? '全部学部' : CAMPUS_LABEL[id]}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <button className={`chip ${category === 'all' ? 'active' : ''}`} type="button" onClick={() => setCategory('all')}>全部类别</button>
        {(Object.keys(CATEGORY_LABEL) as SpotCategory[]).map((id) => (
          <button key={id} className={`chip ${category === id ? 'active' : ''}`} type="button" onClick={() => setCategory(id)}>
            {CATEGORY_LABEL[id]}
          </button>
        ))}
      </div>
      <input className="field" placeholder="搜索地标、食堂、自习室…" value={query} onChange={(e) => setQuery(e.target.value)} />

      <section className="grid gap-3 md:grid-cols-2">
        {filtered.map((spot) => (
          <article key={spot.id} className="card p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-[var(--cherry)]">{CAMPUS_LABEL[spot.campus]} · {CATEGORY_LABEL[spot.category]}</p>
                <h3 className="mt-1 text-lg font-bold">{spot.name}</h3>
              </div>
              <div className="flex gap-2">
                <button className={`chip ${data.favorites.includes(spot.id) ? 'active' : ''}`} type="button" onClick={() => toggleFav(spot.id)}>
                  {data.favorites.includes(spot.id) ? '已收藏' : '收藏'}
                </button>
                <button className={`chip ${data.checkins.includes(spot.id) ? 'active' : ''}`} type="button" onClick={() => toggleCheck(spot.id)}>
                  {data.checkins.includes(spot.id) ? '已打卡' : '打卡'}
                </button>
              </div>
            </div>
            <p className="mt-2 text-sm">{spot.summary}</p>
            <p className="mt-2 text-sm muted">{spot.tips}</p>
          </article>
        ))}
        {filtered.length === 0 && <p className="muted">没有符合筛选的地点，换个关键词试试。</p>}
      </section>
    </div>
  )
}
