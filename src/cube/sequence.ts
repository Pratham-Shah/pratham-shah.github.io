import { inverseAlg, mulberry32, randomScramble } from './moves'
import { applyMove, solvedState, type CubeState, type Move } from './state'

export interface Pose {
  /** Cube state with all whole moves before the active one applied. */
  state: CubeState
  /** The move in progress and how far it has turned, in radians about +axis. */
  active: { move: Move; angle: number } | null
  /** Index of the active (or next) move, 0-based; equals moves.length when done. */
  index: number
}

export interface Sequence {
  moves: readonly Move[]
  /** keyframes[i] is the state after the first i moves. */
  keyframes: readonly CubeState[]
  poseAt(t: number): Pose
}

const smooth = (x: number) => x * x * (3 - 2 * x)

/**
 * Precomputes every intermediate state so that scroll progress maps to a pose
 * in O(1) and scrubbing backwards is exactly as cheap as forwards.
 * Each move dwells briefly at both ends so turns read as distinct clicks.
 */
export function createSequence(start: CubeState, moves: readonly Move[], dwell = 0.12): Sequence {
  const keyframes: CubeState[] = [start]
  for (const m of moves) keyframes.push(applyMove(keyframes[keyframes.length - 1], m))
  const n = moves.length

  return {
    moves,
    keyframes,
    poseAt(t) {
      const x = Math.min(Math.max(t, 0), 1) * n
      if (x >= n) return { state: keyframes[n], active: null, index: n }
      const index = Math.floor(x)
      const local = (x - index - dwell) / (1 - 2 * dwell)
      const f = smooth(Math.min(Math.max(local, 0), 1))
      const move = moves[index]
      if (f === 0) return { state: keyframes[index], active: null, index }
      return { state: keyframes[index], active: { move, angle: f * move.turns * (Math.PI / 2) }, index }
    },
  }
}

/** The hero solve: a fixed 20-move scramble and the sequence that undoes it. */
export function heroSequence(length = 20, seed = 2026): Sequence {
  const scramble = randomScramble(length, mulberry32(seed))
  let scrambled: CubeState = solvedState()
  for (const m of scramble) scrambled = applyMove(scrambled, m)
  return createSequence(scrambled, inverseAlg(scramble))
}
