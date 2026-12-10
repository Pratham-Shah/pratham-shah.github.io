import { profile, type Role } from '../content/profile'
import { Counter } from '../ui/Counter'
import { SectionHead } from './SectionHead'

function RoleCard({ role, index }: { role: Role; index: number }) {
  return (
    <article className="role glass reveal" style={{ '--delay': `${index * 60}ms` } as React.CSSProperties}>
      <div className="role-meta">
        <span className="dates">
          {role.start} – {role.end}
        </span>
        <span>{role.location}</span>
      </div>
      <div>
        <h3 className="role-company">{role.company}</h3>
        <p className="role-title">{role.title}</p>
        <p className="role-summary">{role.summary}</p>
        {role.metrics.length > 0 && (
          <div className="metrics">
            {role.metrics.map((m) => (
              <Counter key={m.label} metric={m} />
            ))}
          </div>
        )}
        <ul className="highlights">
          {role.highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
        <div className="tags">
          {role.tags.map((t) => (
            <span className="tag" key={t}>
              {t}
            </span>
          ))}
        </div>
      </div>
    </article>
  )
}

export function Work() {
  const main = profile.roles.slice(0, 3)
  const rest = profile.roles.slice(3)
  return (
    <section className="section" id="work" data-face="work" aria-labelledby="work-title">
      <div className="container">
        <SectionHead
          id="work"
          title={
            <span id="work-title">
              Shipped where it <span className="serif">counts.</span>
            </span>
          }
          lede="Enterprise scheduling for clinics, AI coaching for millions of chess players, and the unglamorous plumbing that makes both trustworthy."
        />
        <div className="roles">
          {main.map((r, i) => (
            <RoleCard key={r.company} role={r} index={i} />
          ))}
          <div className="roles-compact">
            {rest.map((r, i) => (
              <article
                key={r.company}
                className="role-small glass reveal"
                style={{ '--delay': `${i * 80}ms` } as React.CSSProperties}
              >
                <span className="mono" style={{ fontSize: 12, color: 'var(--fg-3)' }}>
                  {r.start} – {r.end}
                </span>
                <h3 className="role-company">{r.company}</h3>
                <p className="role-title" style={{ margin: 0 }}>
                  {r.title}
                </p>
                <p>{r.summary}</p>
                <p>{r.highlights[0]}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
