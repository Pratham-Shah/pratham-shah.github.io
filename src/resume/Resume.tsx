import { profile } from '../content/profile'
import { FACE_COLORS } from '../scene/runtime'

const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '')

export function Resume() {
  return (
    <>
      <nav className="r-bar">
        <a href="../">← Back to the cube</a>
        <button onClick={() => print()}>Print or save as PDF</button>
      </nav>
      <main className="r-page">
        <header className="r-head">
          <div className="r-mark" aria-hidden>
            {Object.values(FACE_COLORS)
              .concat(FACE_COLORS.work, FACE_COLORS.projects, FACE_COLORS.stack)
              .map((c, i) => (
                <span key={i} style={{ background: c }} />
              ))}
          </div>
          <div>
            <h1>{profile.name}</h1>
            <p className="r-role">
              {profile.role} · {profile.company} · {profile.location}
            </p>
            <p className="r-links">
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
              <a href={profile.links.linkedin}>{host(profile.links.linkedin)}</a>
              <a href={profile.links.github}>{host(profile.links.github)}</a>
            </p>
          </div>
        </header>

        <section>
          <h2>Experience</h2>
          {profile.roles.map((r) => (
            <article key={r.company} className="r-item">
              <div className="r-line">
                <h3>
                  {r.company} <span>· {r.title}</span>
                </h3>
                <span className="r-dates">
                  {r.start} – {r.end} · {r.location}
                </span>
              </div>
              <ul>
                {r.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </article>
          ))}
        </section>

        <section>
          <h2>Projects</h2>
          {profile.projects.map((p) => (
            <article key={p.name} className="r-item">
              <h3>{p.name}</h3>
              <p>{p.detail}</p>
            </article>
          ))}
        </section>

        <section>
          <h2>Skills</h2>
          <dl className="r-skills">
            {profile.skills.map((g) => (
              <div key={g.name}>
                <dt>{g.name}</dt>
                <dd>{g.items.join(', ')}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section>
          <h2>Education</h2>
          {profile.education.map((e) => (
            <article key={e.school} className="r-item">
              <div className="r-line">
                <h3>
                  {e.school} <span>· {e.degree}</span>
                </h3>
                <span className="r-dates">
                  {e.start} – {e.end} · {e.location}
                </span>
              </div>
            </article>
          ))}
        </section>
      </main>
    </>
  )
}
