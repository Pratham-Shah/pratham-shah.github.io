import { normTurns, type Axis, type Layer, type Move } from './state'

// Standard notation -> (axis, layer, quarter turns about +axis).
// A clockwise face turn, seen from outside that face, is a negative rotation
// about the face's outward axis.
const BASE: Record<string, { axis: Axis; layer: Layer; cw: number }> = {
  R: { axis: 0, layer: 1, cw: -1 },
  L: { axis: 0, layer: -1, cw: 1 },
  M: { axis: 0, layer: 0, cw: 1 }, // follows L
  U: { axis: 1, layer: 1, cw: -1 },
  D: { axis: 1, layer: -1, cw: 1 },
  E: { axis: 1, layer: 0, cw: 1 }, // follows D
  F: { axis: 2, layer: 1, cw: -1 },
  B: { axis: 2, layer: -1, cw: 1 },
  S: { axis: 2, layer: 0, cw: -1 }, // follows F
}

export function parseMove(token: string): Move {
  const m = /^([RLMUDEFBS])(2|')?$/.exec(token.trim())
  if (!m) throw new Error(`Bad move: ${token}`)
  const b = BASE[m[1]]
  const turns = m[2] === '2' ? 2 : m[2] === "'" ? -b.cw : b.cw
  return { axis: b.axis, layer: b.layer, turns: normTurns(turns) }
}

export function parseAlg(alg: string): Move[] {
  return alg.split(/\s+/).filter(Boolean).map(parseMove)
}

export function formatMove(move: Move): string {
  for (const [face, b] of Object.entries(BASE)) {
    if (b.axis !== move.axis || b.layer !== move.layer) continue
    const t = normTurns(move.turns)
    if (t === 2) return `${face}2`
    return t === b.cw ? face : `${face}'`
  }
  throw new Error('Unformattable move')
}

export function invertMove(move: Move): Move {
  return { ...move, turns: normTurns(-move.turns) }
}

/** Inverse sequence with adjacent same-layer turns merged and no-ops dropped. */
export function inverseAlg(moves: readonly Move[]): Move[] {
  return simplify([...moves].reverse().map(invertMove))
}

export function simplify(moves: readonly Move[]): Move[] {
  const out: Move[] = []
  for (const m of moves) {
    const top = out[out.length - 1]
    if (top && top.axis === m.axis && top.layer === m.layer) {
      const t = normTurns(top.turns + m.turns)
      if (t === 0) out.pop()
      else out[out.length - 1] = { ...top, turns: t }
    } else if (normTurns(m.turns) !== 0) {
      out.push({ ...m, turns: normTurns(m.turns) })
    }
  }
  return out
}

/** Deterministic PRNG so the hero scramble is identical on every visit. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Random outer-layer scramble that never turns the same axis twice in a row. */
export function randomScramble(length: number, rand: () => number = Math.random): Move[] {
  const moves: Move[] = []
  let lastAxis = -1
  while (moves.length < length) {
    const axis = Math.floor(rand() * 3) as Axis
    if (axis === lastAxis) continue
    const layer: Layer = rand() < 0.5 ? -1 : 1
    const turns = [1, -1, 2][Math.floor(rand() * 3)]
    moves.push({ axis, layer, turns })
    lastAxis = axis
  }
  return moves
}
