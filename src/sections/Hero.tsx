import { useEffect, useRef, useState } from 'react'
import { profile } from '../content/profile'
import { formatMove } from '../cube/moves'
import { heroSequence } from '../cube/sequence'
import { onScroll, pinProgress, scrollToTarget } from '../lib/scroll'
import { reducedMotion } from '../lib/store'
import { runtime } from '../scene/runtime'
import { ArrowRight, FileIcon } from '../ui/icons'
import { StaticCube } from '../ui/StaticCube'

const seq = heroSequence()
const notation = seq.moves.map(formatMove)
/** Must match the scene: the solve completes at 74% of the pinned scroll. */
const SOLVE_END = 0.74

function SolveHud({ heroRef }: { heroRef: React.RefObject<HTMLElement | null> }) {
  const [state, setState] = useState({ index: 0, p: 0 })

  useEffect(() => {
    let raf = 0
    const update = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const p = pinProgress(heroRef.current)
        const index = Math.min(Math.floor((p / SOLVE_END) * notation.length), notation.length)
        setState((s) => (s.index === index && Math.abs(s.p - p) < 0.01 ? s : { index, p }))
      })
    }
    update()
    return onScroll(update)
  }, [heroRef])

  const { index, p } = state
  const solved = index >= notation.length
  const visible = notation.map((m, i) => ({ m, i })).slice(Math.max(0, index - 2), index + 3)

  return (
    <div className="solve-hud" style={{ opacity: p > 0.9 ? 0 : 1, transition: 'opacity .4s' }}>
      <div className="solve-hud-inner glass">
        {p < 0.015 ? (
          <span className="scroll-cue">
            <span className="wheel" aria-hidden />
            Scroll to solve the cube
          </span>
        ) : solved ? (
          <span className="scroll-cue">Solved in 20 moves. Each face is a chapter ↓</span>
        ) : (
          <span className="solve-moves mono" aria-hidden>
            {visible.map(({ m, i }) => (
              <span key={i} className={i < index ? 'dim' : i === index ? 'now' : ''}>
                {m}
              </span>
            ))}
          </span>
        )}
        <span className="solve-ticks" aria-hidden>
          {notation.map((_, i) => (
            <i key={i} className={i < index ? 'on' : i === index && !solved && p > 0.015 ? 'cur' : ''} />
          ))}
        </span>
        <span className="mono" aria-hidden style={{ fontVariantNumeric: 'tabular-nums' }}>
          {String(Math.min(index, notation.length)).padStart(2, '0')}/{notation.length}
        </span>
        <button className="solve-skip" onClick={() => scrollToTarget('#work')}>
          Skip
        </button>
      </div>
    </div>
  )
}

export function Hero({ webgl }: { webgl: boolean }) {
  const heroRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    runtime.heroEl = heroRef.current
    runtime.heroStage = stageRef.current
  }, [])

  return (
    <section className="hero" ref={heroRef} id="top" aria-label="Introduction">
      <div className="hero-pin">
        <div className="container hero-grid">
          <div>
            <p className="eyebrow">
              <span className="status-dot" aria-hidden />
              {profile.role} · {profile.company}
            </p>
            <h1>
              I bring order to <span className="serif">messy problems.</span>
            </h1>
            <p className="hero-sub">{profile.subline}</p>
            <div className="hero-actions">
              <button className="btn btn-primary" onClick={() => scrollToTarget('#work')}>
                See my work <ArrowRight />
              </button>
              <a className="btn btn-ghost glass" href="./resume/">
                <FileIcon /> Resume view
              </a>
            </div>
          </div>
          <div className="cube-stage hero-stage" ref={stageRef}>
            {!webgl && (
              <div className="hero-stage-fallback">
                <StaticCube />
              </div>
            )}
          </div>
        </div>
        {webgl && !reducedMotion && <SolveHud heroRef={heroRef} />}
      </div>
    </section>
  )
}
