import Lenis from 'lenis'
import { reducedMotion } from './store'

let lenis: Lenis | null = null
const listeners = new Set<() => void>()

let started = false

export function initScroll() {
  if (started) return
  started = true
  if (!reducedMotion) {
    lenis = new Lenis({ autoRaf: true, lerp: 0.11, wheelMultiplier: 0.9 })
  }
  const notify = () => listeners.forEach((l) => l())
  addEventListener('scroll', notify, { passive: true })
  addEventListener('resize', notify)
}

export function onScroll(l: () => void): () => void {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

export function scrollToTarget(target: string | HTMLElement | number, opts: { immediate?: boolean; offset?: number } = {}) {
  const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target
  if (el === null) return
  if (lenis) {
    lenis.scrollTo(el, { offset: opts.offset ?? 0, immediate: opts.immediate, duration: 1.4 })
  } else if (typeof el === 'number') {
    scrollTo({ top: el, behavior: reducedMotion ? 'auto' : 'smooth' })
  } else {
    const top = el.getBoundingClientRect().top + scrollY + (opts.offset ?? 0)
    scrollTo({ top, behavior: reducedMotion || opts.immediate ? 'auto' : 'smooth' })
  }
}

export function stopScroll(stop: boolean) {
  if (!lenis) return
  if (stop) lenis.stop()
  else lenis.start()
}

/** Progress 0..1 of the window scrolling through a tall element (sticky pin). */
export function pinProgress(el: HTMLElement | null): number {
  if (!el) return 0
  const r = el.getBoundingClientRect()
  const span = r.height - innerHeight
  if (span <= 0) return r.top < 0 ? 1 : 0
  return Math.min(Math.max(-r.top / span, 0), 1)
}
