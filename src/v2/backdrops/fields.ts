import type { DrawContext } from '../lib/useCanvas'

// Two abstract backdrops: streaming price lines (Cantor) and a drifting
// temperature map (NYU satellite research).

function noise(x: number, y: number, t: number) {
  return (
    Math.sin(x * 1.7 + t * 0.6) * 0.5 +
    Math.sin(y * 2.3 - t * 0.4 + Math.sin(x * 0.9)) * 0.5 +
    Math.sin((x + y) * 1.1 + t * 0.3) * 0.35 +
    Math.sin(Math.hypot(x - 2, y - 1) * 2.6 - t * 0.8) * 0.4
  )
}

export function createTicker() {
  const LINES = 14
  const seeds = Array.from({ length: LINES }, (_, i) => ({ a: 0.6 + (i % 5) * 0.23, b: 1.3 + (i % 3) * 0.41, ph: i * 1.7 }))
  return ({ ctx, w, h, t, theme }: DrawContext) => {
    const dark = theme === 'dark'
    ctx.fillStyle = dark ? '#070b14' : '#e9eef8'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = dark ? 'rgba(120,160,255,0.06)' : 'rgba(30,70,160,0.07)'
    for (let x = 0; x < w; x += 64) ctx.fillRect(x, 0, 1, h)
    for (let y = 0; y < h; y += 64) ctx.fillRect(0, y, w, 1)
    const band = h / (LINES + 1)
    seeds.forEach((s, i) => {
      const base = band * (i + 1)
      ctx.beginPath()
      for (let x = 0; x <= w; x += 6) {
        const u = x / w
        const y = base + Math.sin(u * 9 * s.a + t * s.b + s.ph) * band * 0.28 + Math.sin(u * 23 * s.b - t * 1.7 + s.ph) * band * 0.1
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      const hue = i % 4 === 0
      ctx.strokeStyle = hue ? '#0a84ff' : dark ? 'rgba(160,190,255,0.35)' : 'rgba(30,60,140,0.28)'
      ctx.lineWidth = hue ? 2 : 1.2
      ctx.stroke()
    })
    ctx.font = `500 12px 'Geist Mono Variable', ui-monospace, monospace`
    for (let i = 0; i < 22; i++) {
      const x = ((i * 157 + t * 40) % (w + 200)) - 100
      const y = ((i * 97) % (h - 40)) + 30
      const v = (Math.sin(i * 3.1 + t * 0.9) * 0.5 + 0.5) * 2 + 0.5
      ctx.fillStyle = Math.sin(i + t) > 0 ? '#30d158' : '#ff453a'
      ctx.globalAlpha = 0.55
      ctx.fillText((v > 1.5 ? '+' : '-') + v.toFixed(3), x, y)
    }
    ctx.globalAlpha = 1
  }
}

const RAMP: [number, number, number][] = [
  [48, 18, 110],
  [80, 50, 190],
  [40, 130, 220],
  [40, 200, 170],
  [250, 220, 70],
  [255, 120, 50],
]
function ramp(v: number): [number, number, number] {
  const x = Math.min(Math.max(v, 0), 0.999) * (RAMP.length - 1)
  const i = Math.floor(x)
  const f = x - i
  const a = RAMP[i]
  const b = RAMP[i + 1]
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]
}

export function createHeat() {
  const small = document.createElement('canvas')
  const SW = 96
  const SH = 54
  small.width = SW
  small.height = SH
  const sctx = small.getContext('2d')!
  const img = sctx.createImageData(SW, SH)
  return ({ ctx, w, h, t, theme }: DrawContext) => {
    const dark = theme === 'dark'
    for (let y = 0; y < SH; y++)
      for (let x = 0; x < SW; x++) {
        const v = noise((x / SW) * 6, (y / SH) * 3.4, t * 0.5) * 0.28 + 0.5
        const [r, g, b] = ramp(v)
        const k = (y * SW + x) * 4
        const band = 1
        img.data[k] = r * band
        img.data[k + 1] = g * band
        img.data[k + 2] = b * band
        img.data[k + 3] = 255
      }
    sctx.putImageData(img, 0, 0)
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(small, 0, 0, w, h)
    ctx.fillStyle = dark ? 'rgba(5,5,10,0.35)' : 'rgba(255,255,255,0.12)'
    ctx.fillRect(0, 0, w, h)
  }
}
