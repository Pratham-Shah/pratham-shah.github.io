import { useEffect, useRef, useState } from 'react'
import { GlassCube } from '../gl/glassCube'
import { CubeDriver } from '../gl/cubeDriver'
import { paintBackdrop } from '../gl/paint'
import { getTheme, onTheme, reducedMotion } from '../theme'

// +x, -x, +y, -y, +z, -z
const FACE_COLORS = ['#FF453A', '#FF9F0A', '#F4F4EF', '#FFD60A', '#0A84FF', '#30D158']

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [gl, setGl] = useState(false)
  const [moves, setMoves] = useState<string[]>([])
  const [solving, setSolving] = useState(false)
  const [anchor, setAnchor] = useState({ x: 0, y: 0, half: 0 })

  useEffect(() => {
    const section = sectionRef.current!
    const canvas = canvasRef.current!
    let cube: GlassCube
    try {
      cube = new GlassCube(canvas, FACE_COLORS)
    } catch {
      return
    }
    const driver = new CubeDriver(reducedMotion)
    driver.onMove = (label, isSolving) => {
      setSolving(isSolving)
      setMoves((m) => [...m.slice(-5), label])
    }
    const backdrop = document.createElement('canvas')
    let layout = { w: 0, h: 0, cx: 0, cy: 0, half: 0 }
    let uploaded = -1
    let visible = true
    let raf = 0
    let disposed = false
    let last = performance.now() / 1000
    // Adaptive quality: drop resolution if frames are slow.
    let quality = 1
    let slow = 0
    let frameEma = 1 / 60

    const place = () => {
      const r = section.getBoundingClientRect()
      const w = r.width
      const h = r.height
      const mobile = w < 760
      const half = mobile ? Math.min(w * 0.19, h * 0.1) : Math.min(w * 0.104, h * 0.18)
      const cx = mobile ? w * 0.5 : w * 0.765
      const cy = mobile ? h * 0.475 : h * 0.37
      layout = { w, h, cx, cy, half }
      setAnchor({ x: cx, y: cy, half })
      const dpr = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 1.6) * quality
      cube.resize(w, h, dpr)
      paintBackdrop(backdrop, section, dpr, getComputedStyle(section).backgroundColor)
      cube.setBackdrop(backdrop)
    }

    const frame = () => {
      raf = 0
      const now = performance.now() / 1000
      const raw = now - last
      const dt = Math.min(raw, 0.05)
      last = now
      frameEma += (raw - frameEma) * 0.05
      if (frameEma > 1 / 40 && quality > 0.55) {
        if (++slow > 90) {
          quality = Math.max(0.55, quality * 0.75)
          slow = 0
          frameEma = 1 / 60
          place()
        }
      } else slow = 0
      driver.update(now, dt, visible)
      if (driver.version !== uploaded) {
        cube.setState(driver.state)
        uploaded = driver.version
      }
      const t = driver.twistUniforms()
      cube.render({
        cx: layout.cx,
        cy: layout.cy,
        half: layout.half,
        rot: driver.rotation(),
        twistAxis: t.axis,
        twistLayer: t.layer,
        twistAngle: t.angle,
        dark: getTheme() === 'dark',
      })
      const moving = !reducedMotion || driver.dragging || driver.twist !== null
      if (visible && !document.hidden && moving) raf = requestAnimationFrame(frame)
    }
    const kick = () => {
      if (disposed) return
      if (!raf && visible && !document.hidden) {
        last = performance.now() / 1000
        raf = requestAnimationFrame(frame)
      }
    }

    // Interaction: drag the cube to spin it, click it to turn a layer.
    const near = (e: PointerEvent) => {
      const r = section.getBoundingClientRect()
      return Math.hypot(e.clientX - r.left - layout.cx, e.clientY - r.top - layout.cy) < layout.half * 1.75
    }
    let downAt = { x: 0, y: 0 }
    const onDown = (e: PointerEvent) => {
      if (!near(e) || (e.target as HTMLElement).closest('a,button')) return
      downAt = { x: e.clientX, y: e.clientY }
      driver.dragStart(e.clientX, e.clientY, e.timeStamp)
      section.setPointerCapture(e.pointerId)
      section.classList.add('is-grabbing')
    }
    const onMove = (e: PointerEvent) => {
      const r = section.getBoundingClientRect()
      driver.pointerTilt((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5)
      section.classList.toggle('is-over-cube', near(e))
      driver.dragMove(e.clientX, e.clientY, e.timeStamp)
      if (driver.dragging) kick()
    }
    const onUp = (e: PointerEvent) => {
      if (!driver.dragging) return
      driver.dragEnd()
      section.classList.remove('is-grabbing')
      if (Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) < 5) driver.poke()
      kick()
    }
    section.addEventListener('pointerdown', onDown)
    section.addEventListener('pointermove', onMove)
    section.addEventListener('pointerup', onUp)
    section.addEventListener('pointercancel', onUp)

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      kick()
    })
    io.observe(section)
    const onVis = () => kick()
    document.addEventListener('visibilitychange', onVis)
    const ro = new ResizeObserver(() => {
      if (!disposed) place()
    })
    ro.observe(section)
    const offTheme = onTheme(() => requestAnimationFrame(place))

    document.fonts.ready.then(() => {
      if (disposed) return
      place()
      setGl(true)
      kick()
    })

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      offTheme()
      document.removeEventListener('visibilitychange', onVis)
      section.removeEventListener('pointerdown', onDown)
      section.removeEventListener('pointermove', onMove)
      section.removeEventListener('pointerup', onUp)
      section.removeEventListener('pointercancel', onUp)
      cube.dispose()
    }
  }, [])

  return (
    <section ref={sectionRef} id="top" className={`hero${gl ? ' gl-on' : ''}`} aria-label="Introduction">
      <canvas ref={canvasRef} className="hero-gl" aria-hidden="true" />
      <div className="hero-inner">
        <p className="hero-lede" data-paint>
          Forward Deployed Engineer at InstaLILY AI. I build AI and optimization systems for healthcare operators, and
          before that built the AI coach at Chess.com.
        </p>
        <h1 className="hero-name">
          <span className="hero-line" data-paint>
            Pratham
          </span>
          <span className="hero-line" data-paint>
            Shah
          </span>
        </h1>
      </div>
      {gl && (
        <div className="cube-readout" style={{ left: anchor.x, top: anchor.y + anchor.half * 1.85 }} aria-hidden="true">
          <span className="cube-moves">
            {moves.map((m, i) => (
              <span key={`${i}-${moves.length}`} style={{ opacity: 0.35 + (i / Math.max(moves.length - 1, 1)) * 0.65 }}>
                {m}
              </span>
            ))}
          </span>
          <span className="cube-hint">{solving ? 'solving' : 'drag to spin · click to turn'}</span>
        </div>
      )}
    </section>
  )
}
