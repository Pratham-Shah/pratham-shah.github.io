import { Glass } from 'glisse'
import type { ReactNode } from 'react'

function Chip({ color, children }: { color: string; children: ReactNode }) {
  return (
    <Glass className="story-chip" variant="regular">
      <span className="story-dot" style={{ background: color }} />
      {children}
    </Glass>
  )
}

export function Story() {
  return (
    <section className="story" aria-label="About">
      <p className="eyebrow">In short</p>
      <div className="story-text" role="paragraph">
        I studied computer science at <Chip color="#FF9F0A">VIT</Chip> and then <Chip color="#8E5CFF">NYU</Chip>, interned
        at <Chip color="#0A84FF">Cantor Fitzgerald</Chip>, and spent a year at <Chip color="#30D158">Chess.com</Chip>{' '}
        building its AI coach and the evals behind it. Now I’m at <Chip color="#FF453A">InstaLILY</Chip>, building
        scheduling and ML systems for urgent-care clinics, and working directly with the people who run them.
      </div>
    </section>
  )
}
