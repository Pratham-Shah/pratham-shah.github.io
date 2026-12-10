import { profile } from '../content/profile'
import { playTick } from '../extras/sound'
import { scrollToTarget } from '../lib/scroll'
import { toast, ui } from '../lib/store'
import { ArrowUpRight, CopyIcon, GitHubIcon, LinkedInIcon, MailIcon } from '../ui/icons'
import { SectionHead } from './SectionHead'

export async function copyEmail() {
  try {
    await navigator.clipboard.writeText(profile.email)
    toast(`Copied ${profile.email}`)
    playTick(1.2)
  } catch {
    location.href = `mailto:${profile.email}`
  }
}

export function Contact() {
  return (
    <section className="section contact" id="contact" data-face="contact" aria-labelledby="contact-title">
      <div className="container">
        <SectionHead id="contact" title={<span id="contact-title">Say hello.</span>} />
        <h3 className="contact-title reveal">
          Let’s build something that works <span className="serif">on Monday.</span>
        </h3>
        <div className="contact-actions reveal" style={{ '--delay': '120ms' } as React.CSSProperties}>
          <a className="btn btn-primary email-btn" href={`mailto:${profile.email}`}>
            <MailIcon /> {profile.email}
          </a>
          <button className="btn btn-ghost glass email-btn" onClick={copyEmail} aria-label="Copy email address">
            <CopyIcon /> Copy
          </button>
        </div>
        <div className="contact-actions reveal" style={{ marginTop: 14, '--delay': '200ms' } as React.CSSProperties}>
          <a className="btn btn-ghost glass" href={profile.links.linkedin} target="_blank" rel="noreferrer">
            <LinkedInIcon /> LinkedIn <ArrowUpRight />
          </a>
          <a className="btn btn-ghost glass" href={profile.links.github} target="_blank" rel="noreferrer">
            <GitHubIcon /> GitHub <ArrowUpRight />
          </a>
          <a className="btn btn-ghost glass" href="./resume/">
            Resume view <ArrowUpRight />
          </a>
        </div>

        <footer className="footer">
          <span>
            © {new Date().getFullYear()} {profile.name}. Designed and built in {profile.location.split(',')[0]}.
          </span>
          <span style={{ display: 'inline-flex', gap: 18, alignItems: 'center' }}>
            <button onClick={() => scrollToTarget(0)}>Back to the scramble ↑</button>
            <button className="knight-egg" aria-label="Play chess" title="Play chess" onClick={() => ui.set({ chessOpen: true })}>
              ♞
            </button>
          </span>
        </footer>
      </div>
    </section>
  )
}
