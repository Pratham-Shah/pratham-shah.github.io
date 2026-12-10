import { useEffect, useState } from 'react'
import { profile } from '../content/profile'
import { scrollToTarget } from '../lib/scroll'
import { FACE_COLORS } from '../scene/runtime'
import { FileIcon } from './icons'

const MARK = [
  FACE_COLORS.work,
  FACE_COLORS.projects,
  FACE_COLORS.stack,
  FACE_COLORS.about,
  FACE_COLORS.play,
  FACE_COLORS.contact,
  FACE_COLORS.stack,
  FACE_COLORS.work,
  FACE_COLORS.projects,
]

function Clock() {
  const fmt = () =>
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date())
  const [time, setTime] = useState(fmt)
  useEffect(() => {
    const id = setInterval(() => setTime(fmt()), 15_000)
    return () => clearInterval(id)
  }, [])
  return (
    <span className="clock mono" title="My local time">
      NYC {time}
    </span>
  )
}

export function TopBar() {
  return (
    <header className="topbar">
      <a
        className="brand"
        href="#top"
        onClick={(e) => {
          e.preventDefault()
          scrollToTarget(0)
        }}
      >
        <span className="brand-mark" aria-hidden>
          {MARK.map((c, i) => (
            <span key={i} style={{ background: c }} />
          ))}
        </span>
        {profile.name}
      </a>
      <div className="topbar-meta">
        <Clock />
        <a className="pill glass" href="./resume/">
          <FileIcon width={15} height={15} /> Resume
        </a>
      </div>
    </header>
  )
}
