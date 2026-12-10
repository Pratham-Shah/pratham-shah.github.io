import { useEffect } from 'react'
import { ui, useUi } from '../lib/store'

export function Toast() {
  const t = useUi((s) => s.toast)
  useEffect(() => {
    if (!t) return
    const id = setTimeout(() => ui.set({ toast: null }), 2700)
    return () => clearTimeout(id)
  }, [t])
  if (!t) return null
  return (
    <div key={t.id} className="toast glass glass-strong" role="status">
      {t.text}
    </div>
  )
}

export function Atmosphere() {
  return (
    <div className="atmosphere" aria-hidden>
      <div className="aurora" />
      <div className="gridlines" />
      <div className="grain" />
    </div>
  )
}
