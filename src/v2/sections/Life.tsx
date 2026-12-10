import { useState } from 'react'
import { Glass, SegmentedControl } from 'glisse'
import { life } from '../content'
import { useCanvas, type DrawContext } from '../lib/useCanvas'
import { drawFilm, drawTennis, drawTrack } from '../backdrops/life'

const DRAW: Record<string, (d: DrawContext) => void> = { tennis: drawTennis, f1: drawTrack, movies: drawFilm }

export function Life() {
  const [id, setId] = useState<string>('tennis')
  const ref = useCanvas((d) => DRAW[id](d))
  const item = life.find((l) => l.id === id)!
  return (
    <section id="life" className="life" aria-label="Outside work">
      <div className="life-head">
        <p className="eyebrow">Outside work</p>
        <SegmentedControl
          aria-label="Choose an interest"
          items={life.map((l) => ({ value: l.id, label: l.label }))}
          value={id}
          onValueChange={setId}
        />
      </div>
      <div className="life-stage">
        <canvas ref={ref} className="life-bd" aria-hidden="true" data-glisse-backdrop="" />
        <Glass className="life-glass" variant="clear">
          <div key={id} className="life-card">
            <p className="life-label">{item.label}</p>
            <p className="life-pick">{item.pick}</p>
            <p className="life-note">{item.note}</p>
          </div>
        </Glass>
      </div>
    </section>
  )
}
