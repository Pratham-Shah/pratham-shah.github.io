import { useSyncExternalStore } from 'react'

type Flags = { palette: boolean; chess: boolean }
let flags: Flags = { palette: false, chess: false }
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((l) => l())
}

export function paletteOpen() {
  return flags.palette
}
export function chessOpen() {
  return flags.chess
}

export function setPalette(open: boolean) {
  flags = { ...flags, palette: open }
  emit()
}
export function setChess(open: boolean) {
  flags = { ...flags, chess: open }
  emit()
}

function subscribe(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function usePalette() {
  return useSyncExternalStore(subscribe, paletteOpen)
}
export function useChess() {
  return useSyncExternalStore(subscribe, chessOpen)
}
