import { describe, expect, it } from 'vitest'
import { formatMove, inverseAlg, mulberry32, parseAlg, parseMove, randomScramble, simplify } from './moves'
import { heroSequence } from './sequence'
import { applyMove, applyMoves, isSolved, sameState, solvedState, type Move } from './state'

const ALL = ['R', 'L', 'M', 'U', 'D', 'E', 'F', 'B', 'S']

describe('moves', () => {
  it('every move applied four times is identity', () => {
    for (const face of ALL) {
      const m = parseMove(face)
      const s = applyMoves(solvedState(), [m, m, m, m])
      expect(sameState(s, solvedState()), face).toBe(true)
    }
  })

  it('a move followed by its prime is identity', () => {
    for (const face of ALL) {
      const s = applyMoves(solvedState(), parseAlg(`${face} ${face}'`))
      expect(sameState(s, solvedState()), face).toBe(true)
    }
  })

  it('round-trips notation', () => {
    for (const face of ALL)
      for (const suffix of ['', "'", '2']) expect(formatMove(parseMove(face + suffix))).toBe(face + suffix)
  })

  it('R moves the front-right edge to the top', () => {
    // Clockwise R seen from the right carries the front face up.
    const s = applyMove(solvedState(), parseMove('R'))
    const c = s.find((c) => c.home.join() === '1,0,1')!
    expect(c.pos).toEqual([1, 1, 0])
  })

  it('sexy move has order 6', () => {
    const alg = parseAlg("R U R' U'")
    let s = solvedState()
    for (let i = 0; i < 6; i++) {
      s = applyMoves(s, alg)
      if (i < 5) expect(sameState(s, solvedState())).toBe(false)
    }
    expect(sameState(s, solvedState())).toBe(true)
  })

  it('simplify merges and cancels same-layer turns', () => {
    expect(simplify(parseAlg("R R U U' R"))).toEqual(parseAlg("R'"))
    expect(simplify(parseAlg("F F' "))).toEqual([])
  })
})

describe('scramble and solve', () => {
  it('scramble followed by its inverse returns the solved state', () => {
    const rand = mulberry32(7)
    for (let i = 0; i < 25; i++) {
      const scramble = randomScramble(25, rand)
      const s = applyMoves(applyMoves(solvedState(), scramble), inverseAlg(scramble))
      expect(sameState(s, solvedState())).toBe(true)
    }
  })

  it('isSolved accepts whole-cube rotations and rejects scrambles', () => {
    const rotated = applyMoves(solvedState(), parseAlg("R M' L'")) // = whole-cube x
    expect(sameState(rotated, solvedState())).toBe(false)
    expect(isSolved(rotated)).toBe(true)
    expect(isSolved(applyMove(solvedState(), parseMove('U')))).toBe(false)
  })

  it('never turns the same axis twice in a row', () => {
    const moves: Move[] = randomScramble(200, mulberry32(3))
    for (let i = 1; i < moves.length; i++) expect(moves[i].axis).not.toBe(moves[i - 1].axis)
  })
})

describe('hero sequence', () => {
  const seq = heroSequence()

  it('poseAt(0) is scrambled and poseAt(1) is solved', () => {
    const start = seq.poseAt(0)
    expect(start.active).toBeNull()
    expect(isSolved(start.state)).toBe(false)
    const end = seq.poseAt(1)
    expect(end.active).toBeNull()
    expect(sameState(end.state, solvedState())).toBe(true)
  })

  it('has 20 moves and is deterministic', () => {
    expect(seq.moves.length).toBe(20)
    expect(heroSequence().moves).toEqual(seq.moves)
  })

  it('mid-move poses carry a partial angle in the right direction', () => {
    const t = (3 + 0.5) / seq.moves.length
    const pose = seq.poseAt(t)
    expect(pose.index).toBe(3)
    expect(pose.active).not.toBeNull()
    const full = seq.moves[3].turns * (Math.PI / 2)
    expect(Math.sign(pose.active!.angle)).toBe(Math.sign(full))
    expect(Math.abs(pose.active!.angle)).toBeCloseTo(Math.abs(full) / 2, 5)
  })

  it('clamps out-of-range progress', () => {
    expect(seq.poseAt(-1).index).toBe(0)
    expect(seq.poseAt(2).index).toBe(seq.moves.length)
  })
})
