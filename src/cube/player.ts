import { createStore } from '../lib/createStore'
import { inverseAlg, randomScramble, simplify } from './moves'
import { applyMove, isSolved, normTurns, solvedState, type Axis, type CubeState, type Layer, type Move } from './state'

export interface ActiveTurn {
  axis: Axis
  layer: Layer
  angle: number
}

interface Queued {
  move: Move
  duration: number
  /** Counts toward the timed solve (a human move, not scramble or auto-solve). */
  human: boolean
}

const easeOut = (x: number) => 1 - Math.pow(1 - x, 3)
const HALF_PI = Math.PI / 2

export type PlayPhase = 'idle' | 'scrambling' | 'ready' | 'timing' | 'solved' | 'auto'

/**
 * Free-play cube: a queue of animated turns, a draggable layer, scramble and
 * solve, and a speedcubing timer. Time advances only through update(dt).
 */
export class PlayCube {
  state: CubeState = solvedState()
  /** Net moves applied since solved, kept simplified so "solve" is short. */
  private history: Move[] = []
  private queue: Queued[] = []
  private anim: (Queued & { t: number }) | null = null
  private drag: { axis: Axis; layer: Layer; angle: number } | null = null
  private settle: { axis: Axis; layer: Layer; from: number; to: number; t: number } | null = null

  onTurn: (human: boolean) => void = () => {}
  onSolved: (ms: number) => void = () => {}

  readonly info = createStore({
    phase: 'idle' as PlayPhase,
    moves: 0,
    startedAt: 0,
    elapsed: 0,
  })

  get busy() {
    return this.anim !== null || this.queue.length > 0 || this.settle !== null
  }

  get dragging() {
    return this.drag !== null
  }

  get solved() {
    return isSolved(this.state)
  }

  enqueue(move: Move, opts: { duration?: number; human?: boolean } = {}) {
    this.queue.push({ move, duration: opts.duration ?? 0.17, human: opts.human ?? true })
  }

  scramble(length = 22) {
    if (this.drag) return
    this.queue = []
    for (const m of randomScramble(length)) this.enqueue(m, { duration: 0.065, human: false })
    this.info.set({ phase: 'scrambling', moves: 0, startedAt: 0, elapsed: 0 })
  }

  /** Undo every net move, fast. Runs after anything already queued. */
  solve() {
    const pending = this.queue.map((q) => q.move)
    if (this.anim) pending.unshift(this.anim.move)
    const net = simplify([...this.history, ...pending])
    if (net.length === 0) return
    const inverse = inverseAlg(net)
    const duration = Math.min(0.13, 2.4 / inverse.length)
    for (const m of inverse) this.enqueue(m, { duration, human: false })
    this.info.set({ phase: 'auto' })
  }

  reset() {
    this.queue = []
    this.anim = null
    this.drag = null
    this.settle = null
    this.history = []
    this.state = solvedState()
    this.info.set({ phase: 'idle', moves: 0, startedAt: 0, elapsed: 0 })
  }

  beginDrag(axis: Axis, layer: Layer): boolean {
    if (this.busy) return false
    this.drag = { axis, layer, angle: 0 }
    return true
  }

  setDragAngle(angle: number) {
    if (this.drag) this.drag.angle = angle
  }

  endDrag() {
    if (!this.drag) return
    const { axis, layer, angle } = this.drag
    this.drag = null
    this.settle = { axis, layer, from: angle, to: Math.round(angle / HALF_PI) * HALF_PI, t: 0 }
  }

  /** Advance animations by dt seconds. Returns true while anything is moving. */
  update(dt: number): boolean {
    const info = this.info.get()
    if (info.phase === 'timing') this.info.set({ elapsed: performance.now() - info.startedAt })

    if (this.settle) {
      this.settle.t = Math.min(this.settle.t + dt / 0.16, 1)
      if (this.settle.t >= 1) {
        const { axis, layer, to } = this.settle
        this.settle = null
        const turns = normTurns(Math.round(to / HALF_PI))
        if (turns !== 0) this.commit({ axis, layer, turns }, true)
      }
      return true
    }

    if (!this.anim && this.queue.length) {
      this.anim = { ...this.queue.shift()!, t: 0 }
      this.onTurn(this.anim.human)
    }
    if (this.anim) {
      this.anim.t += dt / this.anim.duration
      if (this.anim.t >= 1) {
        const done = this.anim
        this.anim = null
        this.commit(done.move, done.human)
        // Carry leftover time into the next queued move so fast sequences stay smooth.
        if (this.queue.length) return this.update(0)
      }
      return true
    }
    return this.drag !== null
  }

  active(): ActiveTurn | null {
    if (this.drag) return { ...this.drag }
    if (this.settle) {
      const s = this.settle
      return { axis: s.axis, layer: s.layer, angle: s.from + (s.to - s.from) * easeOut(s.t) }
    }
    if (this.anim) {
      const { move, t } = this.anim
      return { axis: move.axis, layer: move.layer, angle: easeOut(Math.min(t, 1)) * move.turns * HALF_PI }
    }
    return null
  }

  private commit(move: Move, human: boolean) {
    this.state = applyMove(this.state, move)
    this.history = simplify([...this.history, move])
    const info = this.info.get()
    const solved = isSolved(this.state)
    if (solved) this.history = []

    if (info.phase === 'scrambling' && !this.queue.length) {
      this.info.set({ phase: solved ? 'idle' : 'ready' })
      return
    }
    if (!human) {
      if (info.phase === 'auto' && !this.queue.length) this.info.set({ phase: 'idle' })
      return
    }
    const moves = info.moves + 1
    if (info.phase === 'ready') {
      this.info.set({ phase: solved ? 'solved' : 'timing', moves, startedAt: performance.now(), elapsed: 0 })
      if (solved) this.onSolved(0)
    } else if (info.phase === 'timing' && solved) {
      const elapsed = performance.now() - info.startedAt
      this.info.set({ phase: 'solved', moves, elapsed })
      this.onSolved(elapsed)
    } else {
      this.info.set({ moves, phase: info.phase === 'solved' ? 'idle' : info.phase })
    }
  }
}

export const playCube = new PlayCube()
