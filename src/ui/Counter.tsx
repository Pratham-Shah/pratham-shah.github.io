import { useEffect, useState } from 'react'
import type { Metric } from '../content/profile'
import { reducedMotion } from '../lib/store'
import { useInView } from './hooks'

const fmt = (v: number, decimals: number) =>
  v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })

/** A metric whose number rolls up the first time it scrolls into view. */
export function Counter({ metric }: { metric: Metric }) {
  const { value, from = 0, decimals = 0, prefix, suffix, label } = metric
  const [ref, inView] = useInView<HTMLDivElement>('0px 0px -15% 0px')
  const [shown, setShown] = useState(reducedMotion ? value : from)

  useEffect(() => {
    if (!inView || reducedMotion) return
    const start = performance.now()
    const dur = 1600
    let raf = 0
    const tick = (now: number) => {
      const t = Math.min((now - start) / dur, 1)
      const e = 1 - Math.pow(1 - t, 4)
      setShown(from + (value - from) * e)
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [inView, from, value])

  return (
    <div className="metric" ref={ref}>
      <div className="metric-value">
        <span className="sr-only">{`${prefix ?? ''}${fmt(value, decimals)}${suffix ?? ''}`}</span>
        {prefix && (
          <span className="pre" aria-hidden>
            {prefix.trim()}
          </span>
        )}
        <span aria-hidden>{fmt(shown, decimals)}</span>
        {suffix && <span className="unit" aria-hidden>{suffix}</span>}
      </div>
      <div className="metric-label">
        {metric.from !== undefined && <span className="mono">from {fmt(metric.from, decimals)} · </span>}
        {label}
      </div>
    </div>
  )
}
