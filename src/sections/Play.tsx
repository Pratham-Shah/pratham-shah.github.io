import { useEffect, useRef, useSyncExternalStore } from 'react'
import { playCube } from '../cube/player'
import { playSolved } from '../extras/sound'
import { toast, ui } from '../lib/store'
import { runtime } from '../scene/runtime'
import { StaticCube } from '../ui/StaticCube'
import { SectionHead } from './SectionHead'

const fmtTime = (ms: number) => {
  const s = ms / 1000
  return s < 60 ? s.toFixed(2) : `${Math.floor(s / 60)}:${(s % 60).toFixed(2).padStart(5, '0')}`
}

export function Play({ webgl }: { webgl: boolean }) {
  const stageRef = useRef<HTMLDivElement>(null)
  const info = useSyncExternalStore(playCube.info.subscribe, playCube.info.get)

  useEffect(() => {
    if (!webgl) return
    runtime.playStage = stageRef.current
    playCube.onSolved = (ms) => {
      playSolved()
      toast(`Solved in ${fmtTime(ms)}. Recruiters, take note.`)
    }
  }, [webgl])

  // Keep the timer ticking on screen while a solve is being timed.
  useEffect(() => {
    if (info.phase !== 'timing') return
    let raf = 0
    const loop = () => {
      runtime.invalidate()
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [info.phase])

  const act = (fn: () => void) => () => {
    fn()
    runtime.invalidate()
  }

  const status: Record<typeof info.phase, string> = {
    idle: 'Solved. Scramble it, then solve it yourself.',
    scrambling: 'Scrambling…',
    ready: 'Timer starts on your first turn.',
    timing: 'Go go go.',
    solved: 'Solved! Nice.',
    auto: 'Solving…',
  }

  return (
    <section className="section" id="play" data-face="play" aria-labelledby="play-title">
      <div className="container">
        <SectionHead
          id="play"
          title={
            <span id="play-title">
              Your <span className="serif">turn.</span>
            </span>
          }
          lede="The cube from the top of the page is yours now. Drag a layer to turn it, drag the background to spin it around."
        />
        <div className="play-layout">
          <div
            ref={stageRef}
            className="cube-stage play-stage reveal"
            role="application"
            aria-label="Interactive Rubik's cube. Use the keys R L U D F B to turn faces, with Shift for counter-clockwise."
          >
            {!webgl && (
              <div className="hero-stage-fallback">
                <StaticCube />
              </div>
            )}
          </div>
          <div className="play-panel glass reveal" style={{ '--delay': '120ms' } as React.CSSProperties}>
            {webgl ? (
              <>
                <div>
                  <div className={`timer ${info.phase === 'solved' ? 'solved' : ''}`} aria-live="polite">
                    {fmtTime(info.phase === 'timing' || info.phase === 'solved' ? info.elapsed : 0)}
                  </div>
                  <div className="play-stats" style={{ marginTop: 10 }}>
                    <span>{status[info.phase]}</span>
                    <span className="mono">{info.moves} moves</span>
                  </div>
                </div>
                <div className="play-actions">
                  <button className="btn btn-primary" onClick={act(() => playCube.scramble())} disabled={info.phase === 'scrambling'}>
                    Scramble
                  </button>
                  <button className="btn btn-soft" onClick={act(() => playCube.solve())}>
                    Solve it for me
                  </button>
                  <button
                    className="btn btn-soft btn-wide"
                    onClick={act(() => {
                      playCube.reset()
                      runtime.orbit.yaw = 0
                      runtime.orbit.pitch = 0
                    })}
                  >
                    Reset view
                  </button>
                </div>
                <div className="keys" aria-hidden>
                  {['R', 'L', 'U', 'D', 'F', 'B'].map((k) => (
                    <kbd key={k}>{k}</kbd>
                  ))}
                  <span>turn</span>
                  <kbd>⇧</kbd>
                  <span>reverse</span>
                </div>
              </>
            ) : (
              <p className="play-hint">The interactive cube needs WebGL, which this browser has turned off. The chess board below still works.</p>
            )}
            <button className="chess-cta glass" onClick={() => ui.set({ chessOpen: true })}>
              <span className="knight" aria-hidden>
                ♞
              </span>
              <span>
                <strong>Prefer chess?</strong>
                <span>Play a quick game against my tiny engine.</span>
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
