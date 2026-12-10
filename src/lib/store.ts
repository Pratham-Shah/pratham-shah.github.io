import { useSyncExternalStore } from 'react'
import type { FaceId } from '../content/profile'
import { createStore } from './createStore'

export type Theme = 'night' | 'day'

const THEME_KEY = 'ps-theme'
const SOUND_KEY = 'ps-sound'

function initialTheme(): Theme {
  const saved = localStorage.getItem(THEME_KEY)
  if (saved === 'night' || saved === 'day') return saved
  return matchMedia('(prefers-color-scheme: light)').matches ? 'day' : 'night'
}

export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches

export const ui = createStore({
  theme: initialTheme(),
  sound: localStorage.getItem(SOUND_KEY) === 'on',
  /** Section currently in the middle of the viewport; null while in the hero. */
  active: null as FaceId | null,
  paletteOpen: false,
  chessOpen: false,
  toast: null as { id: number; text: string } | null,
  /** Set once the 3D scene has mounted successfully. */
  cubeReady: false,
})

export function useUi<K>(select: (s: ReturnType<typeof ui.get>) => K): K {
  return useSyncExternalStore(ui.subscribe, () => select(ui.get()))
}

ui.subscribe(() => {
  const { theme, sound } = ui.get()
  document.documentElement.dataset.theme = theme
  localStorage.setItem(THEME_KEY, theme)
  localStorage.setItem(SOUND_KEY, sound ? 'on' : 'off')
})
document.documentElement.dataset.theme = ui.get().theme

let toastId = 0
export function toast(text: string) {
  ui.set({ toast: { id: ++toastId, text } })
}

/**
 * Theme switch with a circular reveal from the point that triggered it.
 * Falls back to an instant swap where View Transitions are unsupported.
 */
export function toggleTheme(origin?: { x: number; y: number }) {
  const next: Theme = ui.get().theme === 'night' ? 'day' : 'night'
  const root = document.documentElement
  const x = origin?.x ?? innerWidth / 2
  const y = origin?.y ?? innerHeight
  root.style.setProperty('--vt-x', `${x}px`)
  root.style.setProperty('--vt-y', `${y}px`)
  root.style.setProperty('--vt-r', `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`)
  if (!document.startViewTransition || reducedMotion) {
    ui.set({ theme: next })
    return
  }
  document.startViewTransition(() => {
    ui.set({ theme: next })
  })
}
