import { useEffect, useRef, useState, type PointerEvent } from 'react'

export function Scratchpad({ onClose }: { onClose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen')

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const resize = () => {
      const parent = canvas.parentElement
      if (!parent) return
      const prev = canvas.toDataURL()
      canvas.width = parent.clientWidth
      canvas.height = parent.clientHeight
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--bg-elev') || '#fff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      const img = new Image()
      img.onload = () => ctx.drawImage(img, 0, 0)
      img.src = prev
    }
    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])

  const pos = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!
    const rect = canvas.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  const start = (e: PointerEvent<HTMLCanvasElement>) => {
    drawing.current = true
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    const p = pos(e)
    ctx.beginPath()
    ctx.moveTo(p.x, p.y)
    canvasRef.current?.setPointerCapture(e.pointerId)
  }

  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    const p = pos(e)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = tool === 'eraser' ? 22 : 2.4
    ctx.strokeStyle = tool === 'eraser' ? (getComputedStyle(document.documentElement).getPropertyValue('--bg-elev') || '#fff') : '#c45c6a'
    ctx.lineTo(p.x, p.y)
    ctx.stroke()
  }

  const end = () => {
    drawing.current = false
  }

  const clear = () => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--bg-elev') || '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }

  return (
    <aside className="scratch-panel" aria-label="随手草稿板">
      <div className="space-y-2 border-b border-[var(--line)] p-3">
        <div className="flex items-center justify-between gap-2">
          <strong>随手草稿板</strong>
          <button className="btn btn-ghost" type="button" onClick={onClose}>
            收起
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className={`chip ${tool === 'pen' ? 'active' : ''}`} type="button" onClick={() => setTool('pen')}>
            画笔
          </button>
          <button className={`chip ${tool === 'eraser' ? 'active' : ''}`} type="button" onClick={() => setTool('eraser')}>
            橡皮
          </button>
          <button className="chip" type="button" onClick={clear}>
            清空
          </button>
        </div>
      </div>
      <div className="min-h-0 flex-1">
        <canvas
          ref={canvasRef}
          className="h-full w-full touch-none"
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={end}
          onPointerLeave={end}
        />
      </div>
    </aside>
  )
}
