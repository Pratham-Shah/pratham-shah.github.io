/** Column-major 4×4 matrices in CSS pixels: x right, y down, z toward the viewer. */

export type Mat4 = number[]

export function mul(a: Mat4, b: Mat4): Mat4 {
  const o = new Array<number>(16)
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      o[c * 4 + r] =
        a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]
    }
  }
  return o
}

function translate(x: number, y: number, z: number): Mat4 {
  return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]
}

function rotateX(a: number): Mat4 {
  const c = Math.cos(a)
  const s = Math.sin(a)
  return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]
}

function rotateY(a: number): Mat4 {
  const c = Math.cos(a)
  const s = Math.sin(a)
  return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]
}

function rotateZ(a: number): Mat4 {
  const c = Math.cos(a)
  const s = Math.sin(a)
  return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]
}

/** Pivot `(ox, oy)` in the element lands on `(cx, cy, cz)`. Rotations match CSS rotateX/Y/Z. */
export function plateMatrix(
  cx: number,
  cy: number,
  cz: number,
  rx: number,
  ry: number,
  rz: number,
  w: number,
  h: number,
  pivot: 'center' | 'bottom',
): Mat4 {
  const ox = w / 2
  const oy = pivot === 'bottom' ? h : h / 2
  const rad = Math.PI / 180
  const R = mul(rotateX(rx * rad), mul(rotateY(ry * rad), rotateZ(rz * rad)))
  return mul(translate(cx - ox, cy - oy, cz), mul(translate(ox, oy, 0), mul(R, translate(-ox, -oy, 0))))
}

/** Inverse of a rigid transform (rotation + translation). */
export function invertRigid(m: Mat4): Mat4 {
  const r00 = m[0]
  const r10 = m[1]
  const r20 = m[2]
  const r01 = m[4]
  const r11 = m[5]
  const r21 = m[6]
  const r02 = m[8]
  const r12 = m[9]
  const r22 = m[10]
  const tx = m[12]
  const ty = m[13]
  const tz = m[14]
  const itx = -(r00 * tx + r10 * ty + r20 * tz)
  const ity = -(r01 * tx + r11 * ty + r21 * tz)
  const itz = -(r02 * tx + r12 * ty + r22 * tz)
  return [r00, r01, r02, 0, r10, r11, r12, 0, r20, r21, r22, 0, itx, ity, itz, 1]
}

export function transformPoint(m: Mat4, p: [number, number, number]) {
  return [
    m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12],
    m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13],
    m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14],
  ]
}

export function matrix3d(m: Mat4) {
  return `matrix3d(${m.map((n) => n.toFixed(4)).join(',')})`
}
