import { Command } from 'cmdk'
import { useEffect, useState } from 'react'
import { EMAIL } from '../content'
import { toggleSound, useSound } from '../sound'
import { toggleTheme, useTheme } from '../theme'
import { setChess, setPalette, usePalette } from './flags'

const jumps = [
  { id: 'top', label: 'Top', hint: 'Name' },
  { id: 'work', label: 'Work', hint: 'Four folders' },
  { id: 'projects', label: 'Projects', hint: 'Editor and X-ray' },
  { id: 'life', label: 'Outside', hint: 'Tennis, racing, movies' },
  { id: 'contact', label: 'Contact', hint: EMAIL },
]

export function CommandPalette() {
  const open = usePalette()
  const sound = useSound()
  const theme = useTheme()
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPalette(!open)
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [open])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  if (!open) return null

  const close = () => setPalette(false)
  const go = (id: string) => {
    close()
    document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <div className="overlay" onPointerDown={(e) => e.target === e.currentTarget && close()}>
      <Command
        className="palette"
        label="Command menu"
        loop
        onKeyDown={(e) => {
          if (e.key === 'Escape') close()
        }}
      >
        <Command.Input autoFocus placeholder="Jump, copy email, toggle sound" />
        <Command.List>
          <Command.Empty>Nothing matches.</Command.Empty>
          <Command.Group heading="Go">
            {jumps.map((j) => (
              <Command.Item key={j.id} value={`${j.label} ${j.hint}`} onSelect={() => go(j.id)}>
                {j.label}
                <span className="hint">{j.hint}</span>
              </Command.Item>
            ))}
            <Command.Item value="resume cv" onSelect={() => (location.href = '/resume/')}>
              Resume
            </Command.Item>
          </Command.Group>
          <Command.Group heading="Do">
            <Command.Item
              value="copy email"
              onSelect={() => {
                void navigator.clipboard?.writeText(EMAIL).then(() => {
                  setCopied(true)
                  setTimeout(() => setCopied(false), 1200)
                })
              }}
            >
              {copied ? 'Copied' : 'Copy email'}
              <span className="hint">{EMAIL}</span>
            </Command.Item>
            <Command.Item value="theme dark light" onSelect={() => toggleTheme()}>
              {theme === 'dark' ? 'Light theme' : 'Dark theme'}
            </Command.Item>
            <Command.Item value="sound mute" onSelect={() => toggleSound()}>
              {sound ? 'Mute sound' : 'Sound on'}
            </Command.Item>
            <Command.Item
              value="chess game"
              onSelect={() => {
                close()
                setChess(true)
              }}
            >
              Play chess
            </Command.Item>
          </Command.Group>
        </Command.List>
      </Command>
    </div>
  )
}
