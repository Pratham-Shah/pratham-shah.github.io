import { useSyncExternalStore } from 'react'
import { reducedMotion } from './theme'

const KEY = 'ps3-sound'
const listeners = new Set<() => void>()

let sound = true
try {
  sound = localStorage.getItem(KEY) !== 'off'
} catch {
  /* private mode */
}

export function soundOn() {
  return sound
}

export function setSound(on: boolean) {
  sound = on
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off')
  } catch {
    /* private mode */
  }
  listeners.forEach((l) => l())
}

export function toggleSound() {
  setSound(!sound)
}

function subscribe(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useSound() {
  return useSyncExternalStore(subscribe, soundOn)
}

let ctx: AudioContext | null = null
let master: GainNode | null = null

function audio() {
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = 0.4
    master.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return { ctx, out: master! }
}

function allowed() {
  return sound && !reducedMotion
}

/** One soft tick when a folder opens. Only after that click. */
export function playOpen() {
  if (!allowed()) return
  const { ctx, out } = audio()
  const t = ctx.currentTime
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = 'sine'
  o.frequency.setValueAtTime(740, t)
  o.frequency.exponentialRampToValueAtTime(520, t + 0.07)
  g.gain.setValueAtTime(0.045, t)
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.09)
  o.connect(g).connect(out)
  o.start(t)
  o.stop(t + 0.1)
}

/** Wooden knock for a chess move. */
export function playKnock(capture = false) {
  if (!allowed()) return
  const { ctx, out } = audio()
  const t = ctx.currentTime
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = 'sine'
  o.frequency.setValueAtTime(capture ? 420 : 300, t)
  o.frequency.exponentialRampToValueAtTime(140, t + 0.09)
  g.gain.setValueAtTime(0.12, t)
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.12)
  o.connect(g).connect(out)
  o.start(t)
  o.stop(t + 0.13)
}
