import { profile } from '../content/profile'
import { SectionHead } from './SectionHead'

export function About() {
  const { about, education } = profile
  return (
    <section className="section" id="about" data-face="about" aria-labelledby="about-title">
      <div className="container">
        <SectionHead
          id="about"
          title={
            <span id="about-title">
              How I got <span className="serif">here.</span>
            </span>
          }
        />
        <div className="about-grid">
          <div className="about-copy">
            <p className="about-lead serif reveal">{about.lead}</p>
            {about.paragraphs.map((p, i) => (
              <p key={i} className="reveal" style={{ '--delay': `${i * 80}ms` } as React.CSSProperties}>
                {p}
              </p>
            ))}
          </div>
          <div>
            <ol className="path glass reveal" aria-label="Career path">
              {about.path.map((s) => (
                <li key={s.label}>
                  <span className="year">{s.year}</span>
                  <span>
                    <span className="place">{s.label}</span>
                    <span className="note" style={{ display: 'block' }}>
                      {s.note}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
            <div className="edu">
              {education.map((e, i) => (
                <div key={e.school} className="edu-item glass reveal" style={{ '--delay': `${i * 80}ms` } as React.CSSProperties}>
                  <div>
                    <strong>{e.school}</strong>
                    <span>{e.degree}</span>
                  </div>
                  <span className="dates">
                    {e.start.slice(-4)}–{e.end.slice(-4)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
