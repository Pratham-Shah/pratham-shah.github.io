import { useEffect, useRef, useState } from 'react'
import { faces } from '../content/profile'
import { playTick } from '../extras/sound'
import { onScroll, pinProgress, scrollToTarget } from '../lib/scroll'
import { useUi } from '../lib/store'
import { runtime } from '../scene/runtime'

/**
 * The fixed spot beside the content where the solved cube docks on wide
 * screens. The cube itself is drawn by the WebGL layer; this element only
 * reserves the space, takes clicks and shows the current section's name.
 */
export function RailNavigator() {
  const ref = useRef<HTMLDivElement>(null)
  const active = useUi((s) => s.active)
  const [docked, setDocked] = useState(false)
  const [hover, setHover] = useState<string | null>(null)

  useEffect(() => {
    runtime.railStage = ref.current
    let raf = 0
    const update = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const play = runtime.playStage?.getBoundingClientRect()
        const playNear = !!play && play.top < innerHeight * 0.85 && play.bottom > innerHeight * 0.15
        setDocked(pinProgress(runtime.heroEl) >= 0.999 && !playNear)
      })
    }
    update()
    const unsub = onScroll(update)
    return () => {
      unsub()
      cancelAnimationFrame(raf)
    }
  }, [])

  const face = faces.find((f) => f.id === (hover ?? active)) ?? faces[0]

  return (
    <>
      <div
        ref={ref}
        className={`dock-stage rail-stage ${docked ? 'interactive' : ''}`}
        aria-hidden
        onClick={(e) => {
          const id = runtime.sectionAt(e.clientX, e.clientY)
          if (!id) return
          playTick()
          scrollToTarget(`#${id}`)
        }}
        onPointerMove={(e) => setHover(runtime.sectionAt(e.clientX, e.clientY))}
        onPointerLeave={() => setHover(null)}
      />
      <div className="rail-label" style={{ opacity: docked ? 1 : 0 }} aria-hidden>
        {hover ? 'Go to' : 'You are on'}
        <b>{face.label}</b>
      </div>
    </>
  )
}
