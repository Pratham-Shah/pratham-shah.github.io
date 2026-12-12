import { useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark'
const KEY = 'ps3-theme'
const listeners = new Set<() => void>()

let theme: Theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'

export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches

export function getTheme() {
  return theme
}

export function setTheme(next: Theme, origin?: { x: number; y: number }) {
  const apply = () => {
    theme = next
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem(KEY, next)
    } catch {
      /* private mode */
    }
    listeners.forEach((l) => l())
  }
  const root = document.documentElement
  const x = origin?.x ?? innerWidth - 48
  const y = origin?.y ?? 36
  root.style.setProperty('--vt-x', `${x}px`)
  root.style.setProperty('--vt-y', `${y}px`)
  root.style.setProperty('--vt-r', `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`)
  if (!document.startViewTransition || reducedMotion) apply()
  else document.startViewTransition(apply)
}

export function toggleTheme(origin?: { x: number; y: number }) {
  setTheme(theme === 'dark' ? 'light' : 'dark', origin)
}

function subscribe(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useTheme() {
  return useSyncExternalStore(subscribe, getTheme)
}
