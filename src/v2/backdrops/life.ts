import type { DrawContext } from '../lib/useCanvas'

const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2)

/** A hard court from above with a rally going back and forth. */
export function drawTennis({ ctx, w, h, t, theme }: DrawContext) {
  const dark = theme === 'dark'
  ctx.fillStyle = dark ? '#0f2a24' : '#3f8a6a'
  ctx.fillRect(0, 0, w, h)
  // Court is landscape: baselines left and right.
  const cw = Math.min(w * 0.86, h * 1.9)
  const ch = cw * 0.46
  const x0 = (w - cw) / 2
  const y0 = (h - ch) / 2
  ctx.fillStyle = dark ? '#173d5c' : '#2f6fa6'
  ctx.fillRect(x0, y0, cw, ch)
  ctx.strokeStyle = 'rgba(255,255,255,0.92)'
  ctx.lineWidth = 3
  ctx.strokeRect(x0, y0, cw, ch)
  const alley = ch * 0.125
  ctx.beginPath()
  ctx.moveTo(x0, y0 + alley)
  ctx.lineTo(x0 + cw, y0 + alley)
  ctx.moveTo(x0, y0 + ch - alley)
  ctx.lineTo(x0 + cw, y0 + ch - alley)
  const sv = cw * 0.23
  ctx.moveTo(x0 + sv, y0 + alley)
  ctx.lineTo(x0 + sv, y0 + ch - alley)
  ctx.moveTo(x0 + cw - sv, y0 + alley)
  ctx.lineTo(x0 + cw - sv, y0 + ch - alley)
  ctx.moveTo(x0 + sv, y0 + ch / 2)
  ctx.lineTo(x0 + cw - sv, y0 + ch / 2)
  ctx.stroke()
  ctx.lineWidth = 5
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'
  ctx.beginPath()
  ctx.moveTo(x0 + cw / 2, y0 - 14)
  ctx.lineTo(x0 + cw / 2, y0 + ch + 14)
  ctx.stroke()

  // Rally: each shot crosses the court in 1.1s, bouncing at ~70%.
  const SHOT = 1.1
  const n = Math.floor(t / SHOT)
  const p = (t - n * SHOT) / SHOT
  const yAt = (k: number) => y0 + ch * (0.25 + 0.5 * ((Math.sin(k * 2.7) + 1) / 2))
  const fromLeft = n % 2 === 0
  const ax = fromLeft ? x0 + cw * 0.02 : x0 + cw * 0.98
  const bx = fromLeft ? x0 + cw * 0.98 : x0 + cw * 0.02
  const ay = yAt(n)
  const by = yAt(n + 1)
  const x = ax + (bx - ax) * p
  const y = ay + (by - ay) * p
  const bounceAt = 0.72
  const height = p < bounceAt ? Math.sin((p / bounceAt) * Math.PI) * 1 : Math.sin(((p - bounceAt) / (1 - bounceAt)) * Math.PI) * 0.35
  const r = Math.max(6, cw * 0.009)
  ctx.fillStyle = 'rgba(0,0,0,0.25)'
  ctx.beginPath()
  ctx.ellipse(x + height * 18, y + height * 22, r * 1.1, r * 0.7, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#e4f54a'
  ctx.beginPath()
  ctx.arc(x, y - height * 26, r * (1 + height * 0.35), 0, Math.PI * 2)
  ctx.fill()
  if (Math.abs(p - bounceAt) < 0.05) {
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'
    ctx.lineWidth = 2
    ctx.beginPath()
    const bxp = ax + (bx - ax) * bounceAt
    const byp = ay + (by - ay) * bounceAt
    ctx.arc(bxp, byp, r * 2.2 * (1 + (p - bounceAt + 0.05) * 8), 0, Math.PI * 2)
    ctx.stroke()
  }
}

// A generic circuit (not a real track) as a closed curve.
const TRACK: [number, number][] = [
  [0.12, 0.7], [0.12, 0.36], [0.2, 0.22], [0.38, 0.2], [0.5, 0.3], [0.58, 0.46], [0.7, 0.44], [0.78, 0.26],
  [0.9, 0.24], [0.94, 0.4], [0.88, 0.62], [0.72, 0.72], [0.52, 0.78], [0.3, 0.82], [0.16, 0.8],
]
function trackPoint(u: number, w: number, h: number): [number, number] {
  const n = TRACK.length
  const f = (((u % 1) + 1) % 1) * n
  const i = Math.floor(f)
  const k = f - i
  const p0 = TRACK[(i - 1 + n) % n], p1 = TRACK[i], p2 = TRACK[(i + 1) % n], p3 = TRACK[(i + 2) % n]
  const cr = (a: number, b: number, c: number, d: number) =>
    0.5 * (2 * b + (-a + c) * k + (2 * a - 5 * b + 4 * c - d) * k * k + (-a + 3 * b - 3 * c + d) * k * k * k)
  return [cr(p0[0], p1[0], p2[0], p3[0]) * w, cr(p0[1], p1[1], p2[1], p3[1]) * h]
}

export function drawTrack({ ctx, w, h, t, theme }: DrawContext) {
  const dark = theme === 'dark'
  ctx.fillStyle = dark ? '#0b0b0d' : '#e8e6e0'
  ctx.fillRect(0, 0, w, h)
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  const path = () => {
    ctx.beginPath()
    for (let i = 0; i <= 300; i++) {
      const [x, y] = trackPoint(i / 300, w, h)
      if (i) ctx.lineTo(x, y)
      else ctx.moveTo(x, y)
    }
    ctx.closePath()
  }
  path()
  ctx.strokeStyle = dark ? '#1f2024' : '#cfccc4'
  ctx.lineWidth = Math.max(18, w * 0.022)
  ctx.stroke()
  // Sectors coloured like timing screens: purple, green, yellow.
  const sectors = ['#bf5af2', '#30d158', '#ffd60a']
  sectors.forEach((c, s) => {
    ctx.beginPath()
    for (let i = 0; i <= 100; i++) {
      const [x, y] = trackPoint((s + i / 100) / 3, w, h)
      if (i) ctx.lineTo(x, y)
      else ctx.moveTo(x, y)
    }
    ctx.strokeStyle = c
    ctx.globalAlpha = 0.85
    ctx.lineWidth = 3
    ctx.stroke()
    ctx.globalAlpha = 1
  })
  const [sx, sy] = trackPoint(0.97, w, h)
  ctx.fillStyle = dark ? '#fff' : '#111'
  ctx.fillRect(sx - 2, sy - 16, 4, 32)
  // The car, with a fading trail. Slower in corners via a speed wobble.
  const lap = 7
  const u = (t / lap + Math.sin((t / lap) * Math.PI * 6) * 0.012) % 1
  for (let k = 14; k >= 0; k--) {
    const [x, y] = trackPoint(u - k * 0.004, w, h)
    ctx.globalAlpha = (1 - k / 15) * 0.9
    ctx.fillStyle = '#ff453a'
    ctx.beginPath()
    ctx.arc(x, y, 7 - k * 0.3, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

/** A strip of film frames sliding past. */
export function drawFilm({ ctx, w, h, t, theme }: DrawContext) {
  const dark = theme === 'dark'
  ctx.fillStyle = dark ? '#09080d' : '#1a1722'
  ctx.fillRect(0, 0, w, h)
  const stripH = Math.min(h * 0.62, 420)
  const y0 = (h - stripH) / 2
  ctx.fillStyle = '#0c0b10'
  ctx.fillRect(0, y0, w, stripH)
  const frameH = stripH * 0.72
  const frameW = frameH * 1.5
  const gap = frameH * 0.12
  const pitch = frameW + gap
  const off = (t * 60) % pitch
  const colors = [
    ['#6d5bd0', '#2b1f63'], ['#c2577f', '#4b1630'], ['#e39a4c', '#5a3110'], ['#2fa38a', '#0e3a31'], ['#4a7bd8', '#132a55'],
  ]
  for (let i = -1; i < w / pitch + 2; i++) {
    const x = i * pitch - off
    const c = colors[(((i + Math.floor(t * 60 / pitch)) % 5) + 5) % 5]
    const g = ctx.createLinearGradient(x, y0, x + frameW, y0 + stripH)
    g.addColorStop(0, c[0])
    g.addColorStop(1, c[1])
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.roundRect(x, y0 + (stripH - frameH) / 2, frameW, frameH, 6)
    ctx.fill()
  }
  ctx.fillStyle = 'rgba(255,255,255,0.55)'
  const hole = stripH * 0.06
  for (let x = -((t * 60) % (hole * 2.4)); x < w; x += hole * 2.4) {
    ctx.beginPath()
    ctx.roundRect(x, y0 + hole * 0.6, hole * 1.3, hole, 2)
    ctx.roundRect(x, y0 + stripH - hole * 1.6, hole * 1.3, hole, 2)
    ctx.fill()
  }
  // Projector beam
  const g = ctx.createRadialGradient(w * 0.5, -h * 0.2, 0, w * 0.5, -h * 0.2, h * 1.2)
  g.addColorStop(0, 'rgba(255,240,210,0.18)')
  g.addColorStop(1, 'rgba(255,240,210,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  void ease
}
