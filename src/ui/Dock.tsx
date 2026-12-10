import { useEffect, useRef, useState } from 'react'
import { faces } from '../content/profile'
import { playTick } from '../extras/sound'
import { supportsLiquidGlass } from '../lib/device'
import { scrollToTarget } from '../lib/scroll'
import { toggleTheme, ui, useUi } from '../lib/store'
import { runtime } from '../scene/runtime'
import { SearchIcon, SoundIcon, ThemeIcon } from './icons'
import { useLiquidFilter } from './LiquidGlass'

const liquid = supportsLiquidGlass()
const isMac = /Mac|iPhone|iPad/.test(navigator.platform)

export function Dock({ webgl }: { webgl: boolean }) {
  const active = useUi((s) => s.active)
  const sound = useUi((s) => s.sound)
  const theme = useUi((s) => s.theme)
  const slotRef = useRef<HTMLButtonElement>(null)
  const [dock, setDock] = useState<HTMLElement | null>(null)
  const glass = useLiquidFilter(dock, 'liquid-dock', liquid)

  useEffect(() => {
    runtime.slotStage = slotRef.current
  }, [])

  const go = (id: string, i: number) => {
    playTick(1 + i * 0.08)
    scrollToTarget(`#${id}`)
  }

  return (
    <>
      {glass.svg}
      <nav
        ref={setDock}
        className={`dock glass ${glass.value ? 'liquid' : ''}`}
        style={glass.value ? ({ '--liquid-filter': glass.value } as React.CSSProperties) : undefined}
        aria-label="Sections"
      >
        {webgl && (
          <button
            ref={slotRef}
            className="dock-btn dock-slot"
            aria-label="Cube navigator: click a face to jump to its section"
            onClick={(e) => {
              const id = runtime.sectionAt(e.clientX, e.clientY)
              if (id) go(id, faces.findIndex((f) => f.id === id))
              else ui.set({ paletteOpen: true })
            }}
          />
        )}
        <div className="dock-faces">
          {faces.map((f, i) => (
            <button
              key={f.id}
              data-face={f.id}
              className={`dock-face ${active === f.id ? 'active' : ''}`}
              aria-label={f.label}
              aria-current={active === f.id ? 'true' : undefined}
              onClick={() => go(f.id, i)}
            >
              <span className="sticker" aria-hidden />
              <span className="tip glass glass-strong" aria-hidden>
                {f.label}
              </span>
            </button>
          ))}
        </div>
        <span className="dock-sep" aria-hidden />
        <button
          className="dock-btn"
          aria-label={`Switch to ${theme === 'night' ? 'day' : 'night'} theme`}
          onClick={(e) => {
            playTick(theme === 'night' ? 1.3 : 0.8)
            toggleTheme({ x: e.clientX, y: e.clientY })
          }}
        >
          <ThemeIcon />
        </button>
        <button
          className="dock-btn"
          aria-label="Sound effects"
          aria-pressed={sound}
          onClick={() => {
            ui.set({ sound: !sound })
            if (!sound) setTimeout(() => playTick(1.2), 0)
          }}
        >
          <SoundIcon on={sound} />
        </button>
        <button className="dock-btn dock-k" aria-label="Open command menu" onClick={() => ui.set({ paletteOpen: true })}>
          <SearchIcon width={15} height={15} />
          {isMac ? '⌘K' : 'Ctrl K'}
        </button>
      </nav>
    </>
  )
}
