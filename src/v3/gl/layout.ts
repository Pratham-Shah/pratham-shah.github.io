import { folders } from '../content'
import { invertRigid, mul, plateMatrix, type Mat4 } from './matrix'

export const PERSP = 1100
const MAX = 8

export interface GlassPlate {
  fwd: Mat4
  inv: Mat4
  w: number
  h: number
  thick: number
  tab: number
  /** Front-face center in stage pixels, for the contact shadow. */
  cx: number
  cy: number
}

export interface Scene {
  height: number
  stack: boolean
  plates: GlassPlate[]
  /** CSS matrix3d for each folder cluster, in folder order. */
  cluster: string[]
  /** CSS matrix3d for each sheet, keyed `${folderIndex}-${sheetIndex}`, relative to the cluster. */
  sheets: Record<string, string>
  opacity: Record<string, number>
  folderW: number
  folderH: number
  sheetW: number
  sheetH: number
  /** Per-sheet height in the stacked layout. Empty on desktop, which uses sheetH. */
  sheetHeights: Record<string, number>
}

const REST_RY = [-6.5, -2.2, 2.2, 6.5]
const REST_RZ = [-1.15, -0.35, 0.35, 1.15]

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

/** Stacked sheets size to their copy. ~42 characters fit a line on a phone card. */
function stackSheetH(text: string) {
  const lines = Math.max(2, Math.ceil(text.length / 42))
  return Math.ceil(120 + lines * 18.5)
}

function css(m: Mat4) {
  return `matrix3d(${m.map((n) => n.toFixed(4)).join(',')})`
}

function plate(
  m: Mat4,
  w: number,
  h: number,
  thick: number,
  tab: number,
  cx: number,
  cy: number,
): GlassPlate {
  return { fwd: m, inv: invertRigid(m), w, h, thick, tab, cx, cy }
}

export function computeScene(opts: {
  stageW: number
  open: number[]
  leanX: number[]
  leanY: number[]
  /** Which folder the pointer is over a sheet of. -1 if none. */
  hoverFolder: number
  hover: number[]
}): Scene {
  const { stageW, open, leanX, leanY, hover, hoverFolder } = opts
  const stack = stageW < 760
  const n = folders.length
  const cluster: string[] = []
  const sheets: Record<string, string> = {}
  const opacity: Record<string, number> = {}
  const plates: GlassPlate[] = []

  if (stack) {
    const fw = Math.min(520, Math.max(260, stageW - 40))
    const fh = 118
    const sw = fw
    const gap = 12
    const sheetHeights: Record<string, number> = {}
    let y = 8

    for (let i = 0; i < n; i++) {
      const t = open[i] ?? 0
      const cx = stageW / 2
      const cy = y + fh / 2
      const folderM = plateMatrix(cx, cy, 0, 0, 0, 0, fw, fh, 'center')
      cluster.push(css(folderM))
      plates.push(plate(folderM, fw, fh, 10, 1, cx, cy))
      let cursor = 0
      folders[i].sheets.forEach((sheet, s) => {
        const h = stackSheetH(sheet.text)
        const key = `${i}-${s}`
        sheetHeights[key] = h
        cursor += gap + h
        const hov = i === hoverFolder ? (hover[s] ?? 0) : 0
        const lift = t * cursor
        const local = plateMatrix(fw / 2, fh + lift, 4 + s * 4 + hov * 8, 0, 0, 0, sw, h, 'bottom')
        const world = mul(folderM, local)
        sheets[key] = css(local)
        opacity[key] = t
        if (t > 0.02) {
          const bottomY = cy + fh / 2 + lift
          plates.push(plate(world, sw, h, 10, 0, cx, bottomY - h / 2))
        }
      })
      y += fh + 18 + t * (cursor + gap)
    }
    return {
      height: y + 8,
      stack: true,
      plates: plates.slice(0, MAX),
      cluster,
      sheets,
      opacity,
      folderW: fw,
      folderH: fh,
      sheetW: sw,
      sheetH: 220,
      sheetHeights,
    }
  }

  const fw = Math.max(176, Math.min(214, (stageW - 80) / 4.7))
  const fh = 320
  const sw = fw - 16
  const sh = 272
  const gap = 26
  const total = n * fw + (n - 1) * gap
  const left = (stageW - total) / 2
  const height = 740
  const cy = height * 0.52
  let active = 0
  for (let i = 1; i < n; i++) if ((open[i] ?? 0) > (open[active] ?? 0)) active = i
  const mag = open[active] ?? 0
  const room = Math.min(156, Math.max(64, (stageW - total) / 2 + 24))

  for (let i = 0; i < n; i++) {
    const t = open[i] ?? 0
    let cx = left + fw / 2 + i * (fw + gap)
    if (i < active) cx -= room * mag
    if (i > active) cx += room * mag
    const rx = lerp(11 + (leanX[i] ?? 0), 4, t)
    const ry = lerp(REST_RY[i] + (leanY[i] ?? 0), 0, t)
    const rz = REST_RZ[i] * (1 - t)
    const folderM = plateMatrix(cx, cy, 0, rx, ry, rz, fw, fh, 'center')
    cluster.push(css(folderM))
    plates.push(plate(folderM, fw, fh, 14, 1, cx, cy))

    const count = folders[i].sheets.length
      const mid = (count - 1) / 2
      for (let s = 0; s < count; s++) {
        const ang = (s - mid) * 15 * t
        const hov = t > 0.4 && i === hoverFolder ? (hover[s] ?? 0) : 0
        const shift = (s - mid) * 128 * t
        const lift = t * -16 + hov * -22
        const depth = lerp(-36, 24 + (count - Math.abs(s - mid)) * 18, t) + hov * 40
        const local = plateMatrix(fw / 2 + shift, fh + lift, depth, 0, 0, ang, sw, sh, 'bottom')
      const world = mul(folderM, local)
      sheets[`${i}-${s}`] = css(local)
      opacity[`${i}-${s}`] = Math.min(1, Math.max(0, (t - 0.04) / 0.5))
      if (t > 0.02 && plates.length < MAX) {
        plates.push(plate(world, sw, sh, 12, 0, cx, cy))
      }
    }
  }

  return {
    height,
    stack: false,
    plates: plates.slice(0, MAX),
    cluster,
    sheets,
    opacity,
    folderW: fw,
    folderH: fh,
    sheetW: sw,
    sheetH: sh,
    sheetHeights: {},
  }
}
