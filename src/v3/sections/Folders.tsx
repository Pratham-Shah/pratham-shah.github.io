import { folders } from '../content'
import { playOpen } from '../sound'
import { trackSpring, tweenSpring } from '../spring'
import { reducedMotion } from '../theme'
import { computeScene, PERSP } from '../gl/layout'
import { mountGlass, type Glass } from '../gl/glassStage'
import { paletteOpen, chessOpen } from '../ui/flags'
import { useEffect, useRef, useState } from 'react'

const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches

export function Folders() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const clusterRef = useRef<(HTMLDivElement | null)[]>([])
  const sheetRef = useRef<(HTMLElement | null)[][]>(folders.map(() => []))
  const [open, setOpen] = useState<string | null>(null)
  const openId = useRef<string | null>(null)
  openId.current = open
  const pointer = useRef({ x: 0, y: 0, on: false })
  const hover = useRef({ folder: -1, sheet: -1 })
  const motion = useRef<{
    leanX: ReturnType<typeof trackSpring>[]
    leanY: ReturnType<typeof trackSpring>[]
    open: ReturnType<typeof tweenSpring>[]
    hover: ReturnType<typeof trackSpring>[]
  } | null>(null)
  if (!motion.current) {
    motion.current = {
      leanX: folders.map(() => trackSpring(0)),
      leanY: folders.map(() => trackSpring(0)),
      open: folders.map(() => tweenSpring(0)),
      hover: [0, 1, 2].map(() => trackSpring(0)),
    }
  }

  useEffect(() => {
    motion.current?.open.forEach((spring, i) => spring.to(folders[i].id === open ? 1 : 0, reducedMotion))
  }, [open])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && openId.current && !paletteOpen() && !chessOpen()) setOpen(null)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return
    const m = motion.current!
    const apply = (glass: Glass | null, dt: number) => {
      const stageW = wrap.clientWidth
      const snap = reducedMotion || !finePointer || stageW < 760
      for (let i = 0; i < folders.length; i++) {
        let tx = 0
        let ty = 0
        if (!snap && pointer.current.on && folders[i].id !== openId.current) {
          const fw = Math.max(176, Math.min(214, (stageW - 80) / 4.7))
          const gap = 26
          const total = folders.length * fw + (folders.length - 1) * gap
          const left = (stageW - total) / 2
          const cx = left + fw / 2 + i * (fw + gap)
          const cy = 740 * 0.52
          const dx = pointer.current.x - cx
          const dy = pointer.current.y - cy
          const inf = Math.exp(-(dx * dx + dy * dy) / (360 * 360))
          ty = Math.max(-9, Math.min(9, -dx / 26)) * inf
          tx = Math.max(-7, Math.min(7, dy / 34)) * inf
        }
        m.leanX[i].step(tx, dt, snap)
        m.leanY[i].step(ty, dt, snap)
      }
      for (let s = 0; s < 3; s++) {
        const on = hover.current.sheet === s
        m.hover[s].step(on ? 1 : 0, dt, reducedMotion)
      }
      const scene = computeScene({
        stageW,
        open: m.open.map((s) => s.value),
        leanX: m.leanX.map((s) => s.value),
        leanY: m.leanY.map((s) => s.value),
        hoverFolder: hover.current.folder,
        hover: m.hover.map((s) => s.value),
      })
      wrap.style.height = `${scene.height}px`
      wrap.dataset.stack = scene.stack ? 'true' : 'false'
      scene.cluster.forEach((transform, i) => {
        const el = clusterRef.current[i]
        if (!el) return
        el.style.transform = transform
        el.style.width = `${scene.folderW}px`
        el.style.height = `${scene.folderH}px`
        el.dataset.open = scene.opacity[`${i}-0`] > 0.45 ? 'true' : 'false'
      })
      for (let i = 0; i < folders.length; i++) {
        folders[i].sheets.forEach((_, s) => {
          const el = sheetRef.current[i]?.[s]
          const key = `${i}-${s}`
          if (!el || !scene.sheets[key]) return
          el.style.transform = scene.sheets[key]
          el.style.width = `${scene.sheetW}px`
          el.style.height = `${scene.sheetHeights[key] ?? scene.sheetH}px`
          const opacity = scene.opacity[key] ?? 0
          const count = folders[i].sheets.length
          const mid = Math.floor((count - 1) / 2)
          const front = hover.current.folder === i && hover.current.sheet >= 0 ? hover.current.sheet : mid
          el.style.opacity = String(opacity)
          el.style.pointerEvents = opacity > 0.55 ? 'auto' : 'none'
          el.classList.toggle('is-front', s === front && opacity > 0.55)
          el.dataset.side = s < mid ? 'left' : s > mid ? 'right' : 'mid'
        })
      }
      glass?.draw(
        scene.plates,
        document.documentElement.dataset.theme === 'dark',
        reducedMotion ? 0 : performance.now() / 1000,
        [stageW * 0.5, scene.height * 0.46],
      )
    }
    apply(null, 0)
    return mountGlass(canvas, (glass, dt) => apply(glass, dt))
  }, [])

  const toggle = (id: string) => {
    setOpen((cur) => {
      const next = cur === id ? null : id
      if (next) playOpen()
      return next
    })
  }

  return (
    <section id="work" className="block work" aria-label="Work">
      <p className="label">Work</p>
      <div
        className="stage-wrap"
        ref={wrapRef}
        onPointerMove={(e) => {
          const r = wrapRef.current?.getBoundingClientRect()
          if (!r) return
          pointer.current = { x: e.clientX - r.left, y: e.clientY - r.top, on: true }
        }}
        onPointerLeave={() => {
          pointer.current.on = false
          hover.current = { folder: -1, sheet: -1 }
        }}
      >
        <canvas ref={canvasRef} className="stage-gl" />
        <div className="stage" style={{ perspective: `${PERSP}px`, perspectiveOrigin: '50% 46%' }}>
          <div className="world">
            {folders.map((folder, i) => {
              const isOpen = open === folder.id
              return (
                <div
                  key={folder.id}
                  className="cluster"
                  ref={(el) => {
                    clusterRef.current[i] = el
                  }}
                >
                  <button
                    type="button"
                    className="cover"
                    aria-expanded={isOpen}
                    aria-controls={`${folder.id}-sheets`}
                    onClick={() => toggle(folder.id)}
                  >
                    <span className="cover-tab" aria-hidden="true" />
                    <span className="cover-body">
                      <span>
                        <span className="cover-company">{folder.company}</span>
                        <span className="cover-role">{folder.role}</span>
                      </span>
                      <span className="cover-dates">{folder.dates}</span>
                    </span>
                  </button>
                  <div id={`${folder.id}-sheets`} className="sheets" aria-hidden={isOpen ? undefined : true} inert={isOpen ? undefined : true}>
                    {folder.sheets.map((sheet, s) => (
                      <article
                        key={sheet.title}
                        className="sheet"
                        ref={(el) => {
                          sheetRef.current[i][s] = el
                        }}
                        onPointerEnter={() => {
                          hover.current = { folder: i, sheet: s }
                        }}
                        onPointerLeave={() => {
                          if (hover.current.folder === i && hover.current.sheet === s) hover.current = { folder: -1, sheet: -1 }
                        }}
                      >
                        <p className="sheet-index">{String(s + 1).padStart(2, '0')}</p>
                        <h3>{sheet.title}</h3>
                        <div className="sheet-body">
                          <p>{sheet.text}</p>
                          <p className="sheet-fact">{sheet.fact}</p>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
