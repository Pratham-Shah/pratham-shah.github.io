// Drives the hero cube: idle layer turns (scramble, then solve back),
// drag-to-spin with inertia, and a gentle pointer tilt.

import { applyMove, solvedState, type Axis, type CubeState, type Layer, type Move } from '../../cube/state'
import { formatMove, inverseAlg } from '../../cube/moves'

export interface Twist {
  move: Move
  start: number
  duration: number
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

function rotX(a: number) {
  const c = Math.cos(a), s = Math.sin(a)
  return [1, 0, 0, 0, c, -s, 0, s, c]
}
function rotY(a: number) {
  const c = Math.cos(a), s = Math.sin(a)
  return [c, 0, s, 0, 1, 0, -s, 0, c]
}
function mul(a: number[], b: number[]) {
  const r = new Array(9).fill(0)
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) r[i * 3 + j] += a[i * 3 + k] * b[k * 3 + j]
  return r
}

export class CubeDriver {
  state: CubeState = solvedState()
  twist: Twist | null = null
  private queue: { move: Move; duration: number }[] = []
  private history: Move[] = []
  private nextAt = 0.9
  /** Bumped whenever `state` changes, so the renderer can re-upload. */
  version = 0
  onMove?: (label: string, solved: boolean) => void

  // Orientation
  yaw = -0.62
  pitch = 0.5
  private yawVel = 0.1
  private pitchVel = 0
  private tiltX = 0
  private tiltY = 0
  private targetTiltX = 0
  private targetTiltY = 0
  dragging = false
  private last = { x: 0, y: 0, t: 0 }

  constructor(private reduced: boolean) {}

  pointerTilt(nx: number, ny: number) {
    this.targetTiltX = ny * 0.18
    this.targetTiltY = nx * 0.28
  }

  dragStart(x: number, y: number, t: number) {
    this.dragging = true
    this.last = { x, y, t }
  }

  dragMove(x: number, y: number, t: number) {
    if (!this.dragging) return
    const dt = Math.max(t - this.last.t, 1) / 1000
    const dx = x - this.last.x
    const dy = y - this.last.y
    this.yaw += dx * 0.009
    this.pitch = Math.min(Math.max(this.pitch + dy * 0.007, -1.2), 1.2)
    this.yawVel = (dx * 0.009) / dt
    this.pitchVel = (dy * 0.007) / dt
    this.last = { x, y, t }
  }

  dragEnd() {
    this.dragging = false
  }

  /** Queue one random layer turn right away (a click on the cube). */
  poke() {
    if (this.queue.length > 2) return
    this.queue.push({ move: this.randomMove(), duration: 0.42 })
    this.nextAt = 0
  }

  private randomMove(): Move {
    const prev = this.queue.at(-1)?.move ?? this.history.at(-1)
    let axis: Axis
    do axis = Math.floor(Math.random() * 3) as Axis
    while (prev && prev.axis === axis)
    const layer = (Math.random() < 0.5 ? -1 : 1) as Layer
    const turns = Math.random() < 0.5 ? 1 : -1
    return { axis, layer, turns }
  }

  private plan() {
    if (this.history.length >= 7) {
      // Solve back with the inverse sequence, a little quicker.
      for (const move of inverseAlg(this.history)) this.queue.push({ move, duration: 0.34 })
      this.history = []
      this.solving = this.queue.length
    } else {
      this.queue.push({ move: this.randomMove(), duration: 0.56 })
    }
  }
  private solving = 0

  rotation(): number[] {
    const r = mul(rotX(this.pitch + this.tiltX), rotY(this.yaw + this.tiltY))
    return r
  }

  update(time: number, dt: number, visible: boolean) {
    // Orientation
    if (!this.dragging) {
      this.yawVel += (0.12 - this.yawVel) * Math.min(dt * 1.6, 1)
      this.pitchVel *= Math.exp(-dt * 3)
      this.pitch += (0.5 - this.pitch) * Math.min(dt * 0.6, 1) + this.pitchVel * dt
      this.yaw += (this.reduced ? 0 : this.yawVel) * dt
    }
    this.tiltX += (this.targetTiltX - this.tiltX) * Math.min(dt * 4, 1)
    this.tiltY += (this.targetTiltY - this.tiltY) * Math.min(dt * 4, 1)

    // Turns
    if (this.twist) {
      const p = (time - this.twist.start) / this.twist.duration
      if (p >= 1) {
        this.state = applyMove(this.state, this.twist.move)
        this.version++
        this.twist = null
        if (this.solving > 0) this.solving--
        this.nextAt = time + (this.solving > 0 ? 0.08 : this.queue.length ? 0.12 : 1.1)
        if (this.solving === 0 && this.history.length === 0 && !this.queue.length) this.nextAt = time + 2.2
      }
    }
    if (!this.twist && visible && !this.dragging && time >= this.nextAt && (!this.reduced || this.queue.length)) {
      if (!this.queue.length) this.plan()
      const next = this.queue.shift()
      if (next) {
        this.twist = { move: next.move, start: time, duration: next.duration }
        if (this.solving === 0) this.history.push(next.move)
        this.onMove?.(formatMove(next.move), this.solving > 0)
      }
    }
  }

  twistUniforms() {
    if (!this.twist) return { axis: -1, layer: 0, angle: 0 }
    const p = Math.min(Math.max((performance.now() / 1000 - this.twist.start) / this.twist.duration, 0), 1)
    return {
      axis: this.twist.move.axis,
      layer: this.twist.move.layer,
      angle: easeInOut(p) * this.twist.move.turns * (Math.PI / 2),
    }
  }
}
