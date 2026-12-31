import { useRef } from 'react'
import { exportBackup, parseBackup } from '../lib/storage'
import { useAppState, useThemeToggle } from '../state/AppState'

export function SettingsPage() {
  const { data, setData, toast } = useAppState()
  const { theme, toggle } = useThemeToggle()
  const fileRef = useRef<HTMLInputElement>(null)

  const download = () => {
    const blob = new Blob([exportBackup(data)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `luojia-hub-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast('备份已导出')
  }

  const onImport = async (file: File) => {
    try {
      const text = await file.text()
      const next = parseBackup(text)
      setData(() => next)
      toast('备份已恢复')
    } catch {
      toast('导入失败，请检查 JSON 文件')
    }
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-bold">设置与备份</h1>
        <p className="mt-2 muted">所有课程、错题、专注、习惯和小店订单都只存在这台设备的浏览器里。</p>
      </header>
      <section className="card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold">外观</h2>
            <p className="text-sm muted">当前为{theme === 'dark' ? '深色' : '浅色'}模式</p>
          </div>
          <button className="btn" type="button" onClick={toggle}>{theme === 'dark' ? '切换浅色' : '切换深色'}</button>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn" type="button" onClick={download}>导出备份 JSON</button>
          <button className="btn btn-ghost" type="button" onClick={() => fileRef.current?.click()}>导入恢复 JSON</button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) void onImport(file)
              e.target.value = ''
            }}
          />
        </div>
      </section>
    </div>
  )
}
