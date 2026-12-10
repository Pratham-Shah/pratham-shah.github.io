import { useEffect, useMemo, useRef, useState } from 'react'
import { Glass, SegmentedControl } from 'glisse'
import { work, type BackdropKind } from '../content'
import { useCanvas, type DrawContext } from '../lib/useCanvas'
import { createSchedule } from '../backdrops/schedule'
import { createChess } from '../backdrops/chess'
import { createHeat, createTicker } from '../backdrops/fields'

const MAKERS: Record<BackdropKind, () => (d: DrawContext) => void> = {
  schedule: createSchedule,
  chess: createChess,
  ticker: createTicker,
  heat: createHeat,
}

function Backdrop({ kind, active }: { kind: BackdropKind; active: boolean }) {
  const draw = useMemo(() => MAKERS[kind](), [kind])
  const ref = useCanvas(draw, active)
  return (
    <canvas
      ref={ref}
      className={`work-bd${active ? ' is-active' : ''}`}
      aria-hidden="true"
      {...(active ? { 'data-glisse-backdrop': '' } : {})}
    />
  )
}

export function Work() {
  const sectionRef = useRef<HTMLElement>(null)
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const el = sectionRef.current!
    const onScroll = () => {
      const r = el.getBoundingClientRect()
      const span = r.height - innerHeight
      const p = span > 0 ? Math.min(Math.max(-r.top / span, 0), 0.9999) : 0
      setIndex(Math.floor(p * work.length))
    }
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onScroll)
    return () => {
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', onScroll)
    }
  }, [])

  const jump = (id: string) => {
    const i = work.findIndex((w) => w.id === id)
    const el = sectionRef.current!
    const top = el.getBoundingClientRect().top + scrollY
    const span = el.offsetHeight - innerHeight
    scrollTo({ top: top + (span * (i + 0.5)) / work.length, behavior: 'smooth' })
  }

  const role = work[index]
  return (
    <section ref={sectionRef} id="work" className="work" style={{ height: `${work.length * 100 + 40}svh` }} aria-label="Work">
      <div className="work-stage">
        {work.map((w, i) => (
          <Backdrop key={w.id} kind={w.backdrop} active={i === index} />
        ))}
        <div className="work-top">
          <p className="eyebrow">Work</p>
          <SegmentedControl
            aria-label="Choose a role"
            items={work.map((w) => ({ value: w.id, label: w.tab }))}
            value={role.id}
            onValueChange={jump}
          />
        </div>
        <Glass className={`work-glass${role.side === 'right' ? ' is-right' : ''}`} variant="regular">
          <div key={role.id} className="work-card">
            <p className="work-dates">{role.dates}</p>
            <h2 className="work-company">{role.company}</h2>
            <p className="work-role">{role.role}</p>
            <p className="work-text">{role.text}</p>
            <dl className="work-metrics">
              {role.metrics.map((m) => (
                <div key={m.label}>
                  <dt>{m.label}</dt>
                  <dd>{m.value}</dd>
                </div>
              ))}
            </dl>
            <p className="work-tools">{role.tools}</p>
          </div>
        </Glass>
        <p className={`work-caption${role.side === 'right' ? ' is-left' : ''}`} key={`c-${role.id}`}>
          {role.caption}
        </p>
        <p className="work-count" aria-hidden="true">
          {String(index + 1).padStart(2, '0')} / {String(work.length).padStart(2, '0')}
        </p>
      </div>
    </section>
  )
}
