import { Chess, type Square } from 'chess.js'
import type { DrawContext } from '../lib/useCanvas'

// Morphy's Opera Game (1858), played out with coach-style arrows.
const GAME =
  'e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7 Qb8+ Nxb8 Rd8#'.split(' ')

const GLYPH: Record<string, string> = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' }

interface Frame {
  board: ReturnType<Chess['board']>
  from: Square | null
  to: Square | null
}

function frames(): Frame[] {
  const c = new Chess()
  const out: Frame[] = [{ board: c.board(), from: null, to: null }]
  for (const san of GAME) {
    const m = c.move(san)
    out.push({ board: c.board(), from: m.from, to: m.to })
  }
  return out
}

const ease = (t: number) => {
  const x = Math.min(Math.max(t, 0), 1)
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2
}

function sq(s: Square) {
  return { f: s.charCodeAt(0) - 97, r: Number(s[1]) - 1 }
}

export function createChess() {
  const all = frames()
  return ({ ctx, w, h, t, theme }: DrawContext) => {
    const dark = theme === 'dark'
    const STEP = 1.25
    const total = all.length - 1
    const loop = total * STEP + 4
    const lt = t % loop
    const idx = Math.min(Math.floor(lt / STEP), total)
    const within = lt - idx * STEP

    ctx.fillStyle = dark ? '#0d0e10' : '#efece4'
    ctx.fillRect(0, 0, w, h)
    const narrow = w < 760
    const size = narrow ? Math.max(w * 1.1, h * 0.7) : Math.min(h * 1.0, w * 0.72)
    const s = size / 8
    const ox = narrow ? (w - size) / 2 : w * 0.05
    const oy = (h - size) / 2
    const light = dark ? '#3a3c42' : '#e6dfcf'
    const darkSq = dark ? '#26282d' : '#c8b896'
    for (let f = 0; f < 8; f++)
      for (let r = 0; r < 8; r++) {
        ctx.fillStyle = (f + r) % 2 ? light : darkSq
        ctx.fillRect(ox + f * s, oy + (7 - r) * s, s + 0.5, s + 0.5)
      }

    // Next move: highlight and an arrow, then the piece glides.
    const next = idx < total ? all[idx + 1] : null
    const cur = all[idx]
    const p = next ? ease((within - 0.55) / 0.5) : 0
    if (cur.from && cur.to) {
      ctx.fillStyle = dark ? 'rgba(255,214,10,0.12)' : 'rgba(255,196,0,0.28)'
      for (const x of [cur.from, cur.to]) {
        const q = sq(x)
        ctx.fillRect(ox + q.f * s, oy + (7 - q.r) * s, s, s)
      }
    }

    const board = cur.board
    const moving = next && next.from ? sq(next.from) : null
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `${s * 0.78}px 'Apple Symbols', 'Segoe UI Symbol', 'Noto Sans Symbols 2', serif`
    for (let r = 0; r < 8; r++)
      for (let f = 0; f < 8; f++) {
        const piece = board[7 - r][f]
        if (!piece) continue
        let x = ox + f * s + s / 2
        let y = oy + (7 - r) * s + s / 2 + s * 0.04
        if (moving && moving.f === f && moving.r === r && next?.to) {
          const to = sq(next.to)
          x += (to.f - f) * s * p
          y -= (to.r - r) * s * p
        }
        if (next?.to && p > 0.6) {
          const to = sq(next.to)
          if (to.f === f && to.r === r && !(moving && moving.f === f && moving.r === r)) continue
        }
        const white = piece.color === 'w'
        ctx.lineWidth = s * 0.03
        ctx.strokeStyle = white ? (dark ? '#0d0e10' : '#3a3428') : dark ? '#c9c7bf' : '#f4efe4'
        ctx.fillStyle = white ? (dark ? '#f2f1ec' : '#fbf8f1') : dark ? '#050506' : '#1d1b17'
        ctx.strokeText(GLYPH[piece.type], x, y)
        ctx.fillText(GLYPH[piece.type], x, y)
      }

    if (next && next.from && next.to && within < 1.1) {
      const a = sq(next.from)
      const b = sq(next.to)
      const x0 = ox + a.f * s + s / 2
      const y0 = oy + (7 - a.r) * s + s / 2
      const x1 = ox + b.f * s + s / 2
      const y1 = oy + (7 - b.r) * s + s / 2
      const grow = ease(within / 0.45)
      const alpha = within < 0.85 ? 0.85 : Math.max(0, 0.85 - (within - 0.85) * 3.4)
      const ex = x0 + (x1 - x0) * grow
      const ey = y0 + (y1 - y0) * grow
      const ang = Math.atan2(ey - y0, ex - x0)
      ctx.globalAlpha = alpha
      ctx.strokeStyle = '#30d158'
      ctx.fillStyle = '#30d158'
      ctx.lineCap = 'round'
      ctx.lineWidth = s * 0.16
      ctx.beginPath()
      ctx.moveTo(x0, y0)
      ctx.lineTo(ex - Math.cos(ang) * s * 0.3, ey - Math.sin(ang) * s * 0.3)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(ex, ey)
      ctx.lineTo(ex - Math.cos(ang - 0.5) * s * 0.42, ey - Math.sin(ang - 0.5) * s * 0.42)
      ctx.lineTo(ex - Math.cos(ang + 0.5) * s * 0.42, ey - Math.sin(ang + 0.5) * s * 0.42)
      ctx.closePath()
      ctx.fill()
      ctx.globalAlpha = 1
    }
    ctx.textAlign = 'start'
    ctx.textBaseline = 'alphabetic'
  }
}
