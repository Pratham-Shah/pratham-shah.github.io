import { Button, Glass } from 'glisse'
import { EMAIL, LINKS } from '../content'
import { useCanvas, type DrawContext } from '../lib/useCanvas'

const COLORS = ['#FF453A', '#FF9F0A', '#FFD60A', '#30D158', '#0A84FF', '#BF5AF2']

// Cube stickers drifting past, flattened: a quiet nod to the hero.
function draw({ ctx, w, h, t, theme }: DrawContext) {
  const dark = theme === 'dark'
  ctx.fillStyle = dark ? '#0b0b0c' : '#ecebe6'
  ctx.fillRect(0, 0, w, h)
  const s = Math.max(56, w / 18)
  const cols = Math.ceil(w / s) + 2
  const rows = Math.ceil(h / s) + 1
  for (let r = 0; r < rows; r++) {
    const dir = r % 2 ? 1 : -1
    const off = ((t * 18 * dir) % s) + (dir < 0 ? s : 0)
    for (let c = -1; c < cols; c++) {
      const k = (c * 7 + r * 13 + Math.floor((t * 18 * dir) / s) * dir) | 0
      const pick = ((k % 23) + 23) % 23
      if (pick > 5) continue
      ctx.fillStyle = COLORS[pick]
      ctx.globalAlpha = dark ? 0.85 : 0.9
      ctx.beginPath()
      ctx.roundRect(c * s + off - s + 6, r * s + 6, s - 12, s - 12, s * 0.18)
      ctx.fill()
    }
  }
  ctx.globalAlpha = 1
}

export function Contact() {
  const ref = useCanvas(draw)
  return (
    <section id="contact" className="contact" aria-label="Contact">
      <canvas ref={ref} className="contact-bd" aria-hidden="true" data-glisse-backdrop="" />
      <Glass className="contact-glass" variant="regular">
        <p className="eyebrow">Contact</p>
        <a className="contact-email" href={`mailto:${EMAIL}`}>
          {EMAIL}
        </a>
        <p className="contact-note">The quickest way to reach me. I’m in New York.</p>
        <div className="contact-actions">
          <Button variant="filled" size="lg" onClick={() => (location.href = `mailto:${EMAIL}`)}>
            Email me
          </Button>
          <Button size="lg" onClick={() => open(LINKS.linkedin, '_blank', 'noopener')}>
            LinkedIn
          </Button>
          <Button size="lg" onClick={() => open(LINKS.github, '_blank', 'noopener')}>
            GitHub
          </Button>
          <Button size="lg" onClick={() => (location.href = LINKS.resume)}>
            Resume
          </Button>
        </div>
      </Glass>
      <footer className="foot">
        <span>© 2026 Pratham Shah</span>
        <span>Built with WebGL and Glisse</span>
      </footer>
    </section>
  )
}
