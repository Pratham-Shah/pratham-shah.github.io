import { useEffect, useRef } from 'react'
import { getTheme, reducedMotion, type Theme } from '../theme'

export interface DrawContext {
  ctx: CanvasRenderingContext2D
  w: number
  h: number
  t: number
  dt: number
  theme: Theme
}

/**
 * Sizes a canvas to its box at the device pixel ratio and calls `draw` every
 * frame while it is on screen and `active` is true. With reduced motion it
 * draws a single still frame.
 */
export function useCanvas(draw: (d: DrawContext) => void, active = true) {
  const ref = useRef<HTMLCanvasElement>(null)
  const drawRef = useRef(draw)
  drawRef.current = draw
  const activeRef = useRef(active)
  activeRef.current = active

  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    let w = 0
    let h = 0
    let raf = 0
    let visible = false
    let start = performance.now()
    let last = start
    let disposed = false

    const size = () => {
      const r = canvas.getBoundingClientRect()
      const dpr = Math.min(devicePixelRatio || 1, 2)
      w = r.width
      h = r.height
      canvas.width = Math.max(1, Math.round(w * dpr))
      canvas.height = Math.max(1, Math.round(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const paint = (now: number) => {
      const dt = Math.min(Math.max((now - last) / 1000, 0), 0.05)
      last = now
      drawRef.current({ ctx, w, h, t: Math.max(0, (now - start) / 1000), dt, theme: getTheme() })
    }
    const loop = (now: number) => {
      raf = 0
      if (disposed) return
      paint(now)
      if (visible && activeRef.current && !reducedMotion && !document.hidden) raf = requestAnimationFrame(loop)
    }
    const kick = () => {
      if (disposed || raf) return
      last = performance.now()
      raf = requestAnimationFrame(loop)
    }
    const ro = new ResizeObserver(() => {
      size()
      paint(performance.now())
    })
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) kick()
    }, { rootMargin: '100px' })
    io.observe(canvas)
    const onVis = () => kick()
    document.addEventListener('visibilitychange', onVis)
    canvas.addEventListener('kick', kick)
    start = performance.now()
    return () => {
      disposed = true
      canvas.removeEventListener('kick', kick)
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  useEffect(() => {
    if (!active) return
    // Restart the loop when it becomes active again.
    const c = ref.current
    if (c) c.dispatchEvent(new Event('kick'))
  }, [active])

  return ref
}
