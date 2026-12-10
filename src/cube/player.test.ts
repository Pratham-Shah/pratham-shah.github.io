import { describe, expect, it } from 'vitest'
import { parseMove } from './moves'
import { PlayCube } from './player'
import { isSolved } from './state'

function run(p: PlayCube, maxSteps = 5000) {
  for (let i = 0; i < maxSteps && p.update(1 / 60); i++);
}

describe('PlayCube', () => {
  it('scramble then solve returns to solved', () => {
    const p = new PlayCube()
    p.scramble()
    run(p)
    expect(p.solved).toBe(false)
    expect(p.info.get().phase).toBe('ready')
    p.solve()
    run(p)
    expect(p.solved).toBe(true)
    expect(p.info.get().phase).toBe('idle')
  })

  it('times a human solve and reports it', () => {
    const p = new PlayCube()
    let reported = -1
    p.onSolved = (ms) => (reported = ms)
    p.enqueue(parseMove('R'), { human: false })
    p.info.set({ phase: 'ready' })
    run(p)
    p.enqueue(parseMove("R'"))
    run(p)
    expect(p.solved).toBe(true)
    expect(p.info.get().phase).toBe('solved')
    expect(reported).toBeGreaterThanOrEqual(0)
  })

  it('snaps a drag to the nearest quarter turn', () => {
    const p = new PlayCube()
    expect(p.beginDrag(1, 1)).toBe(true)
    p.setDragAngle(Math.PI / 2 * 0.7)
    p.endDrag()
    run(p)
    expect(p.solved).toBe(false)
    expect(p.info.get().moves).toBe(1)

    p.beginDrag(1, 1)
    p.setDragAngle(-Math.PI / 2 * 0.9)
    p.endDrag()
    run(p)
    expect(isSolved(p.state)).toBe(true)
  })

  it('a small drag springs back without moving', () => {
    const p = new PlayCube()
    p.beginDrag(0, -1)
    p.setDragAngle(0.3)
    p.endDrag()
    run(p)
    expect(p.info.get().moves).toBe(0)
  })
})
