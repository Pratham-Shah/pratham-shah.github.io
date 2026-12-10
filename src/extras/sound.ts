import { ui } from '../lib/store'

// All sounds are synthesised; no audio files to download.
let ctx: AudioContext | null = null
let master: GainNode | null = null

function audio() {
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = 0.5
    master.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return { ctx, out: master! }
}

const enabled = () => ui.get().sound

/** Short plasticky click for a layer turn. Pitch varies slightly per call. */
export function playTurn(intensity = 1) {
  if (!enabled()) return
  const { ctx, out } = audio()
  const t = ctx.currentTime
  const len = 0.05
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * len), ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 6)
  const src = ctx.createBufferSource()
  src.buffer = buffer
  const bp = ctx.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.value = 1800 + Math.random() * 900
  bp.Q.value = 2.2
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.55 * intensity, t)
  g.gain.exponentialRampToValueAtTime(0.001, t + len)
  src.connect(bp).connect(g).connect(out)
  src.start(t)

  const o = ctx.createOscillator()
  const og = ctx.createGain()
  o.type = 'triangle'
  o.frequency.setValueAtTime(240 + Math.random() * 40, t)
  o.frequency.exponentialRampToValueAtTime(120, t + 0.06)
  og.gain.setValueAtTime(0.12 * intensity, t)
  og.gain.exponentialRampToValueAtTime(0.001, t + 0.07)
  o.connect(og).connect(out)
  o.start(t)
  o.stop(t + 0.08)
}

/** Bright arpeggio for a solved cube. */
export function playSolved() {
  if (!enabled()) return
  const { ctx, out } = audio()
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5]
  notes.forEach((f, i) => {
    const t = ctx.currentTime + i * 0.075
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = 'sine'
    o.frequency.value = f
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(0.16, t + 0.015)
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.9)
    o.connect(g).connect(out)
    o.start(t)
    o.stop(t + 1)
  })
}

/** Soft tick for UI: dock, palette, toggles. */
export function playTick(pitch = 1) {
  if (!enabled()) return
  const { ctx, out } = audio()
  const t = ctx.currentTime
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = 'sine'
  o.frequency.setValueAtTime(880 * pitch, t)
  o.frequency.exponentialRampToValueAtTime(660 * pitch, t + 0.05)
  g.gain.setValueAtTime(0.07, t)
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.08)
  o.connect(g).connect(out)
  o.start(t)
  o.stop(t + 0.09)
}

/** Wooden knock for chess moves. */
export function playKnock(capture = false) {
  if (!enabled()) return
  const { ctx, out } = audio()
  const t = ctx.currentTime
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = 'sine'
  o.frequency.setValueAtTime(capture ? 420 : 320, t)
  o.frequency.exponentialRampToValueAtTime(capture ? 160 : 140, t + 0.09)
  g.gain.setValueAtTime(0.35, t)
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.12)
  o.connect(g).connect(out)
  o.start(t)
  o.stop(t + 0.13)
}
