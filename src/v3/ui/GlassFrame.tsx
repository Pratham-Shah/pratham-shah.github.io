import type { ReactNode } from 'react'
import { useEffect, useRef } from 'react'
import { plateMatrix, invertRigid } from '../gl/matrix'
import { mountGlass } from '../gl/glassStage'
import { reducedMotion } from '../theme'

/** A flat frosted plate. Same shader as the folders, already open. */
export function GlassFrame({ children }: { children: ReactNode }) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return
    return mountGlass(canvas, (glass) => {
      if (!glass) return
      const w = wrap.clientWidth
      const h = wrap.clientHeight
      const m = plateMatrix(w / 2, h / 2, 0, 0, 0, 0, w, h, 'center')
      glass.draw(
        [{ fwd: m, inv: invertRigid(m), w, h, thick: 18, tab: 0, cx: w / 2, cy: h / 2 }],
        document.documentElement.dataset.theme === 'dark',
        reducedMotion ? 0 : performance.now() / 1000,
        [w * 0.5, h * 0.4],
      )
    })
  }, [])

  return (
    <div className="frame" ref={wrapRef}>
      <canvas ref={canvasRef} className="frame-gl" />
      <div className="frame-body">{children}</div>
    </div>
  )
}
