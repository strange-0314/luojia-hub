import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { loadData, saveData } from '../lib/storage'
import type { AppData, ThemeMode } from '../types'

interface Store {
  data: AppData
  setData: (updater: (prev: AppData) => AppData) => void
  toast: (message: string) => void
  toastMessage: string
}

const Ctx = createContext<Store | null>(null)

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [data, setRaw] = useState<AppData>(() => loadData())
  const [toastMessage, setToastMessage] = useState('')

  useEffect(() => {
    saveData(data)
    document.documentElement.classList.toggle('dark', data.theme === 'dark')
  }, [data])

  useEffect(() => {
    if (!toastMessage) return
    const t = window.setTimeout(() => setToastMessage(''), 2200)
    return () => window.clearTimeout(t)
  }, [toastMessage])

  const value = useMemo<Store>(
    () => ({
      data,
      setData: (updater) => setRaw((prev) => updater(prev)),
      toast: setToastMessage,
      toastMessage,
    }),
    [data, toastMessage],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAppState(): Store {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useAppState 必须在 Provider 内使用')
  return ctx
}

export function useThemeToggle(): { theme: ThemeMode; toggle: () => void } {
  const { data, setData } = useAppState()
  return {
    theme: data.theme,
    toggle: () =>
      setData((prev) => ({
        ...prev,
        theme: prev.theme === 'dark' ? 'light' : 'dark',
      })),
  }
}
