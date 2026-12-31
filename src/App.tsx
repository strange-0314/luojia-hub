import { useEffect, useState } from 'react'
import { CampusPage } from './pages/CampusPage'
import { Dashboard } from './pages/Dashboard'
import { FocusPage } from './pages/FocusPage'
import { GpaPage } from './pages/GpaPage'
import { QuizPage } from './pages/QuizPage'
import { SettingsPage } from './pages/SettingsPage'
import { AppStateProvider, useAppState, useThemeToggle } from './state/AppState'
import type { ModuleId } from './types'

const NAV: { id: ModuleId; label: string; icon: string }[] = [
  { id: 'home', label: '总览', icon: '⌂' },
  { id: 'gpa', label: '绩点', icon: '◎' },
  { id: 'quiz', label: '刷题', icon: '✎' },
  { id: 'campus', label: '校园', icon: '❀' },
  { id: 'focus', label: '专注', icon: '◉' },
]

function readHash(): ModuleId {
  const raw = window.location.hash.replace('#/', '').replace('#', '')
  const allowed: ModuleId[] = ['home', 'gpa', 'quiz', 'campus', 'focus', 'settings']
  return allowed.includes(raw as ModuleId) ? (raw as ModuleId) : 'home'
}

function Shell() {
  const { toastMessage } = useAppState()
  const { theme, toggle } = useThemeToggle()
  const [module, setModule] = useState<ModuleId>(() => readHash())

  useEffect(() => {
    const onHash = () => setModule(readHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const go = (id: ModuleId) => {
    window.location.hash = `#/${id}`
    setModule(id)
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <p className="text-xs tracking-[0.22em] text-[var(--cherry)]">LUOJIA HUB</p>
          <h1 className="mt-1 text-xl font-bold">珞珈百宝箱</h1>
          <p className="mt-1 text-sm muted">武汉大学本科生工作台</p>
        </div>
        <nav className="flex flex-1 flex-col gap-2">
          {NAV.map((item) => (
            <button key={item.id} className={`chip text-left ${module === item.id ? 'active' : ''}`} type="button" onClick={() => go(item.id)}>
              {item.icon} {item.label}
            </button>
          ))}
          <button className={`chip text-left ${module === 'settings' ? 'active' : ''}`} type="button" onClick={() => go('settings')}>
            ⚙ 设置
          </button>
        </nav>
        <button className="btn btn-ghost" type="button" onClick={toggle}>
          {theme === 'dark' ? '浅色模式' : '深色模式'}
        </button>
      </aside>

      <div className="main-col">
        <div className="mb-4 flex items-center justify-between gap-3 md:hidden">
          <div>
            <p className="text-xs tracking-[0.18em] text-[var(--cherry)]">LUOJIA HUB</p>
            <strong>珞珈百宝箱</strong>
          </div>
          <div className="flex gap-2">
            <button className="chip" type="button" onClick={() => go('settings')}>设置</button>
            <button className="chip" type="button" onClick={toggle}>{theme === 'dark' ? '浅色' : '深色'}</button>
          </div>
        </div>

        {module === 'home' && <Dashboard onJump={go} />}
        {module === 'gpa' && <GpaPage />}
        {module === 'quiz' && <QuizPage />}
        {module === 'campus' && <CampusPage />}
        {module === 'focus' && <FocusPage />}
        {module === 'settings' && <SettingsPage />}
      </div>

      <nav className="bottom-nav" aria-label="主导航">
        {NAV.map((item) => (
          <button key={item.id} className={`rounded-xl px-1 py-2 text-xs ${module === item.id ? 'bg-[var(--bg-soft)] font-bold' : ''}`} type="button" onClick={() => go(item.id)}>
            <div>{item.icon}</div>
            {item.label}
          </button>
        ))}
      </nav>

      {toastMessage && <div className="toast">{toastMessage}</div>}
    </div>
  )
}

export default function App() {
  return (
    <AppStateProvider>
      <Shell />
    </AppStateProvider>
  )
}
