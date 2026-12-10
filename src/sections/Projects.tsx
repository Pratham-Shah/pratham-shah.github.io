import { useRef } from 'react'
import { profile, type Project } from '../content/profile'
import { reducedMotion } from '../lib/store'
import { ArrowUpRight, GitHubIcon } from '../ui/icons'
import { SectionHead } from './SectionHead'

/** Three coloured cursors editing the same code, for the collaborative editor. */
function CursorsArt() {
  const lines = [62, 38, 80, 54, 70, 30, 66, 46]
  const cursors = [
    { y: 1, x: 44, c: 'var(--c-work)', n: 'ana' },
    { y: 4, x: 58, c: 'var(--c-play)', n: 'raj' },
    { y: 6, x: 30, c: 'var(--c-stack)', n: 'you' },
  ]
  return (
    <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect x="40" y="28" width="320" height="200" rx="14" fill="var(--bg)" opacity="0.7" stroke="var(--line-2)" />
      <circle cx="60" cy="46" r="4" fill="var(--c-work)" />
      <circle cx="74" cy="46" r="4" fill="var(--c-stack)" />
      <circle cx="88" cy="46" r="4" fill="var(--c-play)" />
      {lines.map((w, i) => (
        <g key={i}>
          <text x="58" y={82 + i * 18} fontSize="9" fill="var(--fg-3)" fontFamily="var(--font-mono)">
            {i + 1}
          </text>
          <rect x={76 + (i % 3) * 14} y={75 + i * 18} width={w * 2.4} height="7" rx="3.5" fill="var(--fg)" opacity={0.14 + (i % 2) * 0.08} />
        </g>
      ))}
      {cursors.map((c, i) => (
        <g key={c.n} className="cursor-blink" style={{ animationDelay: `${i * 0.6}s` }}>
          <rect x={76 + c.x * 2.4} y={71 + c.y * 18} width="2" height="15" fill={c.c} />
          <rect x={76 + c.x * 2.4} y={58 + c.y * 18} width="26" height="12" rx="3" fill={c.c} />
          <text x={80 + c.x * 2.4} y={67 + c.y * 18} fontSize="8" fill="#111" fontFamily="var(--font-mono)">
            {c.n}
          </text>
        </g>
      ))}
    </svg>
  )
}

/** A dotted rib cage and a probability bar chart, for the X-ray classifier. */
function XrayArt() {
  const ribs = Array.from({ length: 6 }, (_, i) => i)
  const bars = [0.82, 0.41, 0.23, 0.12]
  return (
    <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1" fill="var(--fg)" opacity="0.18" />
        </pattern>
      </defs>
      <rect width="400" height="250" fill="url(#dots)" />
      <g stroke="var(--fg)" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.75">
        <path d="M160 40v170" opacity="0.6" />
        {ribs.map((i) => (
          <g key={i}>
            <path d={`M156 ${62 + i * 24} C ${120 - i * 2} ${58 + i * 24}, ${96 - i * 3} ${80 + i * 24}, ${100 - i * 2} ${100 + i * 26}`} />
            <path d={`M164 ${62 + i * 24} C ${200 + i * 2} ${58 + i * 24}, ${224 + i * 3} ${80 + i * 24}, ${220 + i * 2} ${100 + i * 26}`} />
          </g>
        ))}
      </g>
      <rect x="186" y="96" width="44" height="44" rx="6" fill="none" stroke="var(--c-projects)" strokeWidth="2" strokeDasharray="5 4" className="scan-box" />
      {bars.map((v, i) => (
        <g key={i} transform={`translate(262 ${80 + i * 26})`}>
          <rect width="100" height="10" rx="5" fill="var(--fg)" opacity="0.08" />
          <rect width={v * 100} height="10" rx="5" fill={i === 0 ? 'var(--c-projects)' : 'var(--fg)'} opacity={i === 0 ? 1 : 0.3} />
        </g>
      ))}
    </svg>
  )
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const ref = useRef<HTMLElement>(null)

  const onMove = (e: React.PointerEvent) => {
    if (reducedMotion || e.pointerType !== 'mouse') return
    const el = ref.current!
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    el.style.transform = `perspective(1100px) rotateX(${(0.5 - y) * 6}deg) rotateY(${(x - 0.5) * 8}deg) translateY(-4px)`
    el.style.setProperty('--gx', `${x * 100}%`)
    el.style.setProperty('--gy', `${y * 100}%`)
  }
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = ''
  }

  return (
    <article
      ref={ref}
      className="project glass reveal"
      style={{ '--delay': `${index * 100}ms` } as React.CSSProperties}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <div className="project-art">
        {project.motif === 'cursors' ? <CursorsArt /> : <XrayArt />}
        <div className="glare" />
      </div>
      <div className="project-body">
        <h3>{project.name}</h3>
        <p className="hook serif">{project.summary}</p>
        <p className="detail">{project.detail}</p>
        <div className="tags">
          {project.tags.map((t) => (
            <span className="tag" key={t}>
              {t}
            </span>
          ))}
        </div>
      </div>
    </article>
  )
}

export function Projects() {
  return (
    <section className="section" id="projects" data-face="projects" aria-labelledby="projects-title">
      <div className="container">
        <SectionHead
          id="projects"
          title={
            <span id="projects-title">
              Built to <span className="serif">learn.</span>
            </span>
          }
          lede="Side projects and research where I picked something hard on purpose."
        />
        <div className="projects">
          {profile.projects.map((p, i) => (
            <ProjectCard key={p.name} project={p} index={i} />
          ))}
        </div>
        <div className="projects-more reveal">
          <a className="btn btn-ghost glass" href={profile.links.github} target="_blank" rel="noreferrer">
            <GitHubIcon /> More on GitHub <ArrowUpRight />
          </a>
        </div>
      </div>
    </section>
  )
}
