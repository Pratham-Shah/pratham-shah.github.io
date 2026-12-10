import { useEffect, useRef, useState } from 'react'
import { faces, type FaceId } from '../content/profile'
import { ui } from '../lib/store'
import { FACE_COLORS } from '../scene/runtime'

/** Adds .in to every .reveal element as it enters the viewport. */
export function useRevealAll() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) {
            e.target.classList.add('in')
            io.unobserve(e.target)
          }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.08 },
    )
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

/** Tracks which section crosses the middle of the viewport and tints the page. */
export function useActiveSection() {
  useEffect(() => {
    const els = faces.map((f) => document.getElementById(f.id)).filter(Boolean) as HTMLElement[]
    const visible = new Map<string, boolean>()
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visible.set(e.target.id, e.isIntersecting)
        const current = faces.find((f) => visible.get(f.id))
        ui.set({ active: (current?.id as FaceId | undefined) ?? null })
      },
      { rootMargin: '-48% 0px -48% 0px' },
    )
    els.forEach((el) => io.observe(el))

    const apply = () => {
      const active = ui.get().active ?? 'work'
      const i = faces.findIndex((f) => f.id === active)
      const root = document.documentElement.style
      root.setProperty('--accent', FACE_COLORS[active])
      root.setProperty('--accent-2', FACE_COLORS[faces[(i + 2) % faces.length].id])
    }
    apply()
    const unsub = ui.subscribe(apply)
    return () => {
      io.disconnect()
      unsub()
    }
  }, [])
}

/** True once the element has been on screen. */
export function useInView<T extends Element>(margin = '0px') {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true)
          io.disconnect()
        }
      },
      { rootMargin: margin },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [margin])
  return [ref, inView] as const
}
