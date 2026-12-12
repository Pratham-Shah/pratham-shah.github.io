import { expect, test } from 'vitest'
import { invertRigid, plateMatrix, transformPoint } from './matrix'

test('a plate center lands on cx, cy, cz', () => {
  const w = 200
  const h = 300
  const m = plateMatrix(400, 250, 12, 0, 0, 0, w, h, 'center')
  const p = transformPoint(m, [w / 2, h / 2, 0])
  expect(p[0]).toBeCloseTo(400)
  expect(p[1]).toBeCloseTo(250)
  expect(p[2]).toBeCloseTo(12)
})

test('the bottom edge stays fixed while a sheet fans', () => {
  const w = 190
  const h = 250
  const m = plateMatrix(100, 400, 5, 10, -6, 24, w, h, 'bottom')
  const p = transformPoint(m, [w / 2, h, 0])
  expect(p[0]).toBeCloseTo(100)
  expect(p[1]).toBeCloseTo(400)
  expect(p[2]).toBeCloseTo(5)
})

test('inverse brings a rotated point back', () => {
  const m = plateMatrix(180, 90, 20, 12, -8, 4, 210, 300, 'center')
  const inv = invertRigid(m)
  const back = transformPoint(inv, transformPoint(m, [40, 70, 0]) as [number, number, number])
  expect(back[0]).toBeCloseTo(40)
  expect(back[1]).toBeCloseTo(70)
  expect(back[2]).toBeCloseTo(0)
})
