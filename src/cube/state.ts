// Pure Rubik's cube model. No rendering, no three.js.
// Coordinates match three.js: +x right, +y up, +z toward the viewer (front).

export type Axis = 0 | 1 | 2
export type Layer = -1 | 0 | 1
export type Vec3 = readonly [number, number, number]
/** Row-major 3x3 integer rotation matrix. */
export type Mat3 = readonly [number, number, number, number, number, number, number, number, number]

export interface Cubie {
  id: number
  /** Position in the solved cube; also defines which stickers the cubie carries. */
  home: Vec3
  pos: Vec3
  rot: Mat3
}

export type CubeState = readonly Cubie[]

export interface Move {
  axis: Axis
  layer: Layer
  /** Quarter turns about the +axis direction (right-hand rule): -1, 1 or 2. */
  turns: number
}

export const IDENTITY: Mat3 = [1, 0, 0, 0, 1, 0, 0, 0, 1]

/** The six outward face normals, indexed so that face i has axis floor(i/2). */
export const FACE_NORMALS: readonly Vec3[] = [
  [1, 0, 0], // +x  right
  [-1, 0, 0], // -x  left
  [0, 1, 0], // +y  up
  [0, -1, 0], // -y  down
  [0, 0, 1], // +z  front
  [0, 0, -1], // -z  back
]

export function solvedState(): Cubie[] {
  const cubies: Cubie[] = []
  let id = 0
  for (let x = -1; x <= 1; x++)
    for (let y = -1; y <= 1; y++)
      for (let z = -1; z <= 1; z++) {
        if (x === 0 && y === 0 && z === 0) continue
        cubies.push({ id: id++, home: [x, y, z], pos: [x, y, z], rot: IDENTITY })
      }
  return cubies
}

/** Normalise quarter turns into {-1, 1, 2}; 0 means no-op. */
export function normTurns(turns: number): number {
  const q = ((turns % 4) + 4) % 4
  return q === 3 ? -1 : q
}

function cosSin(turns: number): [number, number] {
  switch (((turns % 4) + 4) % 4) {
    case 0:
      return [1, 0]
    case 1:
      return [0, 1]
    case 2:
      return [-1, 0]
    default:
      return [0, -1]
  }
}

export function rotMat(axis: Axis, turns: number): Mat3 {
  const [c, s] = cosSin(turns)
  if (axis === 0) return [1, 0, 0, 0, c, -s, 0, s, c]
  if (axis === 1) return [c, 0, s, 0, 1, 0, -s, 0, c]
  return [c, -s, 0, s, c, 0, 0, 0, 1]
}

export function mulMat(a: Mat3, b: Mat3): Mat3 {
  const r = new Array<number>(9)
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) {
      let sum = 0
      for (let k = 0; k < 3; k++) sum += a[i * 3 + k] * b[k * 3 + j]
      r[i * 3 + j] = sum
    }
  return r as unknown as Mat3
}

export function mulVec(m: Mat3, v: Vec3): Vec3 {
  return [
    m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
    m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
    m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
  ]
}

export function inLayer(c: Cubie, move: Pick<Move, 'axis' | 'layer'>): boolean {
  return c.pos[move.axis] === move.layer
}

export function applyMove(state: CubeState, move: Move): Cubie[] {
  const q = rotMat(move.axis, move.turns)
  return state.map((c) =>
    inLayer(c, move) ? { ...c, pos: mulVec(q, c.pos), rot: mulMat(q, c.rot) } : c,
  )
}

export function applyMoves(state: CubeState, moves: readonly Move[]): Cubie[] {
  let s = state as Cubie[]
  for (const m of moves) s = applyMove(s, m)
  return s
}

/**
 * True when every face shows one colour. Works for any whole-cube orientation,
 * so slice moves that shift the centres still count as solved.
 */
export function isSolved(state: CubeState): boolean {
  const faceColour = new Map<string, number>()
  for (const c of state) {
    for (let f = 0; f < 6; f++) {
      const n = FACE_NORMALS[f]
      const axis = Math.floor(f / 2)
      if (c.home[axis] !== n[axis]) continue // cubie carries no sticker on this home face
      const world = mulVec(c.rot, n)
      const key = world.join(',')
      const seen = faceColour.get(key)
      if (seen === undefined) faceColour.set(key, f)
      else if (seen !== f) return false
    }
  }
  return true
}

export function sameState(a: CubeState, b: CubeState): boolean {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) {
    const x = a[i]
    const y = b[i]
    if (x.id !== y.id) return false
    for (let k = 0; k < 3; k++) if (x.pos[k] !== y.pos[k]) return false
    for (let k = 0; k < 9; k++) if (x.rot[k] !== y.rot[k]) return false
  }
  return true
}
