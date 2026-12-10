/** Minimal external store; React reads it with useSyncExternalStore. */
export function createStore<T extends object>(initial: T) {
  let state = initial
  const listeners = new Set<() => void>()
  return {
    get: () => state,
    set(patch: Partial<T> | ((s: T) => Partial<T>)) {
      const next = typeof patch === 'function' ? patch(state) : patch
      let changed = false
      for (const k in next) if (!Object.is(next[k], state[k])) changed = true
      if (!changed) return
      state = { ...state, ...next }
      listeners.forEach((l) => l())
    },
    subscribe(l: () => void): () => void {
      listeners.add(l)
      return () => {
        listeners.delete(l)
      }
    },
  }
}
