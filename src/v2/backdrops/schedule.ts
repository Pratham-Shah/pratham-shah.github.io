import type { DrawContext } from '../lib/useCanvas'

// A week of clinic shifts that a "solver" places, then a call-out gets covered.

interface Shift {
  row: number
  day: number
  start: number // hour
  end: number
  tone: number
  delay: number
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const LIGHT = [
  ['#cdd9ff', '#7d93e8'],
  ['#ffd9c4', '#e89a72'],
  ['#cdeed8', '#6fbf8d'],
  ['#f3d2ef', '#c77fbd'],
  ['#fff0b5', '#d9b94a'],
]
const DARK = [
  ['#24305c', '#6f86e6'],
  ['#4a2b1e', '#e08a5c'],
  ['#1d3d2b', '#5fc285'],
  ['#3f2140', '#cf7cc4'],
  ['#3d3416', '#dcbc4c'],
]

function rand(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const ease = (t: number) => 1 - (1 - Math.min(Math.max(t, 0), 1)) ** 3

export function createSchedule() {
  const ROWS = 11
  let cycle = -999
  let shifts: Shift[] = []
  let callout = 0
  let cover = { row: 0 }

  const build = (seed: number) => {
    const r = rand(seed)
    shifts = []
    for (let row = 0; row < ROWS; row++) {
      for (let day = 0; day < 7; day++) {
        if (r() < 0.3) continue
        const early = r() < 0.5
        const start = early ? 7 + Math.floor(r() * 2) : 13 + Math.floor(r() * 3)
        const len = 6 + Math.floor(r() * 4)
        shifts.push({ row, day, start, end: Math.min(start + len, 23), tone: Math.floor(r() * 5), delay: r() * 1.6 + (day * 0.08) })
      }
    }
    callout = Math.floor(r() * shifts.length)
    const s = shifts[callout]
    let row = (s.row + 3 + Math.floor(r() * 5)) % ROWS
    if (shifts.some((x) => x.row === row && x.day === s.day)) row = (row + 1) % ROWS
    cover = { row }
  }

  return ({ ctx, w, h, t, theme }: DrawContext) => {
    const PERIOD = 11
    const c = Math.floor(t / PERIOD)
    if (c !== cycle) {
      cycle = c
      build(1000 + c * 17)
    }
    const lt = t - c * PERIOD
    const dark = theme === 'dark'
    const pal = dark ? DARK : LIGHT
    ctx.fillStyle = dark ? '#0f1012' : '#f2f0ea'
    ctx.fillRect(0, 0, w, h)

    const top = Math.max(96, h * 0.13)
    const left = w * 0.04
    const colW = (w - left * 2) / 7
    const rowH = (h - top - h * 0.06) / ROWS
    const line = dark ? 'rgba(255,255,255,0.07)' : 'rgba(17,17,16,0.08)'

    ctx.font = `500 12px 'Geist Mono Variable', ui-monospace, monospace`
    ctx.fillStyle = dark ? 'rgba(255,255,255,0.45)' : 'rgba(17,17,16,0.45)'
    for (let d = 0; d < 7; d++) {
      ctx.fillText(DAYS[d], left + d * colW + 10, top - 14)
      ctx.fillStyle = line
      ctx.fillRect(left + d * colW, top - 6, 1, h)
      ctx.fillStyle = dark ? 'rgba(255,255,255,0.45)' : 'rgba(17,17,16,0.45)'
    }
    ctx.fillStyle = line
    for (let r = 0; r <= ROWS; r++) ctx.fillRect(left, top + r * rowH, w - left * 2, 1)

    const fade = lt > PERIOD - 0.8 ? 1 - (lt - (PERIOD - 0.8)) / 0.8 : 1
    ctx.globalAlpha = fade
    const CALL = 5.2
    shifts.forEach((s, i) => {
      const p = ease((lt - s.delay) / 0.7)
      if (p <= 0) return
      const x0 = left + s.day * colW + ((s.start - 6) / 18) * colW
      const x1 = left + s.day * colW + ((s.end - 6) / 18) * colW
      const y = top + s.row * rowH + rowH * 0.18
      const bh = rowH * 0.64
      const drop = (1 - p) * -rowH * 1.4
      let alpha = p
      let fill = pal[s.tone][0]
      let edge = pal[s.tone][1]
      if (i === callout && lt > CALL) {
        const q = (lt - CALL) / 0.9
        fill = dark ? '#5a1d1d' : '#ffd0cc'
        edge = '#ff453a'
        alpha = q < 1 ? 1 : Math.max(0, 1 - (q - 1) * 1.5)
      }
      ctx.globalAlpha = alpha * fade
      ctx.fillStyle = fill
      ctx.beginPath()
      ctx.roundRect(x0 + 2, y + drop, Math.max(x1 - x0 - 4, 6), bh, 6)
      ctx.fill()
      ctx.fillStyle = edge
      ctx.fillRect(x0 + 2, y + drop + 4, 3, bh - 8)
    })
    // The cover shift slides into the gap.
    if (lt > CALL + 1.3) {
      const s = shifts[callout]
      const q = ease((lt - CALL - 1.3) / 0.9)
      const x0 = left + s.day * colW + ((s.start - 6) / 18) * colW
      const x1 = left + s.day * colW + ((s.end - 6) / 18) * colW
      const fromY = top + cover.row * rowH + rowH * 0.18
      const toY = top + s.row * rowH + rowH * 0.18
      const y = fromY + (toY - fromY) * q
      ctx.globalAlpha = fade
      ctx.fillStyle = dark ? '#173a2a' : '#d4f5e0'
      ctx.beginPath()
      ctx.roundRect(x0 + 2, y, Math.max(x1 - x0 - 4, 6), rowH * 0.64, 6)
      ctx.fill()
      ctx.strokeStyle = '#30d158'
      ctx.lineWidth = 2
      ctx.stroke()
      if (q >= 1) {
        ctx.fillStyle = dark ? '#7ee2a0' : '#1c7c43'
        ctx.font = `500 11px 'Geist Mono Variable', ui-monospace, monospace`
        ctx.fillText('covered', x0 + 8, y - 6)
      }
    }
    ctx.globalAlpha = 1
  }
}
