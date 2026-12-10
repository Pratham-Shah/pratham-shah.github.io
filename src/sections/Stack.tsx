import { profile } from '../content/profile'
import { FACE_COLORS } from '../scene/runtime'
import { SectionHead } from './SectionHead'

// Each group is one 3x3 cube face. Tiles take the stack colour, with a few
// "scrambled" stickers from other faces so it reads as a real cube face.
const SCRAMBLE = [FACE_COLORS.work, FACE_COLORS.projects, FACE_COLORS.about, FACE_COLORS.play, FACE_COLORS.contact]

export function Stack() {
  return (
    <section className="section" id="stack" data-face="stack" aria-labelledby="stack-title">
      <div className="container">
        <SectionHead
          id="stack"
          title={
            <span id="stack-title">
              Tools I <span className="serif">reach for.</span>
            </span>
          }
          lede="From the model to the pager. I like owning a problem end to end, so the stack goes all the way down."
        />
        <div className="stack-grid">
          {profile.skills.map((g, gi) => {
            const tiles = [...g.items, ...Array(Math.max(0, 9 - g.items.length)).fill(null)].slice(0, 9) as (string | null)[]
            return (
              <div key={g.name} className="stack-group glass reveal" style={{ '--delay': `${gi * 70}ms` } as React.CSSProperties}>
                <h3>
                  <span>{g.name}</span>
                  <span>{g.items.length}</span>
                </h3>
                <ul className="face-grid" role="list">
                  {tiles.map((t, i) =>
                    t ? (
                      <li
                        key={t}
                        className="tile"
                        style={
                          (i + gi) % 4 === 1
                            ? ({ '--tile': SCRAMBLE[(i + gi) % SCRAMBLE.length] } as React.CSSProperties)
                            : undefined
                        }
                      >
                        {t}
                      </li>
                    ) : (
                      <li key={`empty-${i}`} className="tile empty" aria-hidden />
                    ),
                  )}
                </ul>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
