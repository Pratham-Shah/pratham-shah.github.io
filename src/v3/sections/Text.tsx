import { EMAIL, LINKS, life, story } from '../content'
import { toggleTheme, useTheme } from '../theme'

export function Mast() {
  const theme = useTheme()
  return (
    <header className="mast" id="top">
      <button
        type="button"
        className="theme-btn"
        onClick={(e) => toggleTheme({ x: e.clientX, y: e.clientY })}
        aria-label={theme === 'dark' ? 'Switch to light' : 'Switch to dark'}
      >
        {theme === 'dark' ? 'Light' : 'Dark'}
      </button>
      <h1>Pratham Shah</h1>
      <p className="mast-line">Software engineer in New York</p>
      <nav className="mast-links" aria-label="Contact links">
        <a href={`mailto:${EMAIL}`}>Email</a>
        <a href={LINKS.linkedin}>LinkedIn</a>
        <a href={LINKS.github}>GitHub</a>
        <a href={LINKS.resume}>Resume</a>
      </nav>
    </header>
  )
}

export function Story() {
  return (
    <section className="block story" aria-label="About">
      {story.map((line) => (
        <p key={line}>{line}</p>
      ))}
    </section>
  )
}

export function Life() {
  return (
    <section id="life" className="block life" aria-label="Outside work">
      <p className="label">Outside</p>
      <ul>
        {life.map((item) => (
          <li key={item.id}>
            <span>{item.label}</span>
            <span className="placeholder">{item.value}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Contact() {
  return (
    <section id="contact" className="block contact" aria-label="Contact">
      <p className="label">Contact</p>
      <a className="email" href={`mailto:${EMAIL}`}>
        {EMAIL}
      </a>
      <p className="mast-links">
        <a href={LINKS.linkedin}>LinkedIn</a>
        <a href={LINKS.github}>GitHub</a>
      </p>
    </section>
  )
}
