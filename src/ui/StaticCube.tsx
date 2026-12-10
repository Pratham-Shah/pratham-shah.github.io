import { FACE_COLORS } from '../scene/runtime'

/**
 * Isometric SVG cube shown when WebGL is unavailable.
 * Front = Work, right = Projects, top = Stack, like the 3D cube's hero view.
 */
export function StaticCube({ size = 320 }: { size?: number }) {
  const s = 30 // sticker pitch in SVG units
  const cos = Math.cos(Math.PI / 6)
  const faces: { color: string; at: (i: number, j: number) => [number, number][] }[] = [
    {
      // top
      color: FACE_COLORS.stack,
      at: (i, j) => {
        const o = (x: number, y: number): [number, number] => [100 + (x - y) * s * cos, 30 + (x + y) * s * 0.5]
        return [o(i, j), o(i + 1, j), o(i + 1, j + 1), o(i, j + 1)]
      },
    },
    {
      // front-left
      color: FACE_COLORS.work,
      at: (i, j) => {
        const o = (x: number, y: number): [number, number] => [100 - 3 * s * cos + x * s * cos, 30 + 1.5 * s + x * s * 0.5 + y * s]
        return [o(i, j), o(i + 1, j), o(i + 1, j + 1), o(i, j + 1)]
      },
    },
    {
      // front-right
      color: FACE_COLORS.projects,
      at: (i, j) => {
        const o = (x: number, y: number): [number, number] => [100 + x * s * cos, 30 + 3 * s - x * s * 0.5 + y * s]
        return [o(i, j), o(i + 1, j), o(i + 1, j + 1), o(i, j + 1)]
      },
    },
  ]

  const inset = (pts: [number, number][]) => {
    const cx = pts.reduce((a, p) => a + p[0], 0) / 4
    const cy = pts.reduce((a, p) => a + p[1], 0) / 4
    return pts.map(([x, y]) => `${cx + (x - cx) * 0.84},${cy + (y - cy) * 0.84}`).join(' ')
  }

  return (
    <svg viewBox="0 0 200 215" width={size} height={size} role="img" aria-label="A solved Rubik's cube">
      <polygon
        points={`100,30 ${100 + 3 * s * cos},${30 + 1.5 * s} ${100 + 3 * s * cos},${30 + 4.5 * s} 100,${30 + 6 * s} ${100 - 3 * s * cos},${30 + 4.5 * s} ${100 - 3 * s * cos},${30 + 1.5 * s}`}
        fill="var(--fg)"
        opacity="0.9"
      />
      {faces.map((f, fi) =>
        Array.from({ length: 9 }, (_, k) => (
          <polygon key={`${fi}-${k}`} points={inset(f.at(k % 3, Math.floor(k / 3)))} fill={f.color} />
        )),
      )}
    </svg>
  )
}
