import { Command } from 'cmdk'
import { useEffect } from 'react'
import { faces, profile } from '../content/profile'
import { playCube } from '../cube/player'
import { playTick } from '../extras/sound'
import { scrollToTarget, stopScroll } from '../lib/scroll'
import { toggleTheme, ui, useUi } from '../lib/store'
import { copyEmail } from '../sections/Contact'
import { runtime } from '../scene/runtime'
import { CopyIcon, CubeIcon, FileIcon, GitHubIcon, LinkedInIcon, MailIcon, SoundIcon, ThemeIcon } from './icons'

export function CommandPalette() {
  const open = useUi((s) => s.paletteOpen)
  const sound = useUi((s) => s.sound)
  const theme = useUi((s) => s.theme)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        ui.set((s) => ({ paletteOpen: !s.paletteOpen }))
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    stopScroll(open)
    if (open) playTick(1.1)
  }, [open])

  if (!open) return null

  const close = () => ui.set({ paletteOpen: false })
  const run = (fn: () => void) => () => {
    close()
    fn()
  }

  return (
    <div className="overlay" onPointerDown={(e) => e.target === e.currentTarget && close()}>
      <Command
        className="palette glass"
        label="Command menu"
        loop
        onKeyDown={(e) => {
          if (e.key === 'Escape') close()
        }}
      >
        <Command.Input autoFocus placeholder="Jump to a section, copy my email, scramble the cube…" />
        <Command.List>
          <Command.Empty>Nothing matches. Try “work” or “chess”.</Command.Empty>
          <Command.Group heading="Go to">
            {faces.map((f) => (
              <Command.Item key={f.id} value={`${f.label} ${f.blurb}`} onSelect={run(() => scrollToTarget(`#${f.id}`))}>
                <span className="sticker" data-face={f.id} aria-hidden />
                {f.label}
                <span className="hint">{f.blurb}</span>
              </Command.Item>
            ))}
            <Command.Item value="top start scramble beginning" onSelect={run(() => scrollToTarget(0))}>
              <span className="icon">
                <CubeIcon width={16} height={16} />
              </span>
              Back to the top
            </Command.Item>
            <Command.Item value="resume cv" onSelect={run(() => (location.href = './resume/'))}>
              <span className="icon">
                <FileIcon width={16} height={16} />
              </span>
              Resume view
            </Command.Item>
          </Command.Group>
          <Command.Group heading="Do">
            <Command.Item value="copy email" onSelect={run(copyEmail)}>
              <span className="icon">
                <CopyIcon width={16} height={16} />
              </span>
              Copy my email
              <span className="hint">{profile.email}</span>
            </Command.Item>
            <Command.Item
              value="scramble cube play rubik"
              onSelect={run(() => {
                scrollToTarget('#play')
                setTimeout(() => {
                  playCube.scramble()
                  runtime.invalidate()
                }, 1500)
              })}
            >
              <span className="icon">
                <CubeIcon width={16} height={16} />
              </span>
              Scramble the cube
            </Command.Item>
            <Command.Item value="play chess game knight" onSelect={run(() => ui.set({ chessOpen: true }))}>
              <span className="icon" aria-hidden>
                ♞
              </span>
              Play chess
            </Command.Item>
            <Command.Item value="theme dark light day night toggle" onSelect={run(() => toggleTheme())}>
              <span className="icon">
                <ThemeIcon />
              </span>
              Switch to {theme === 'night' ? 'day' : 'night'}
            </Command.Item>
            <Command.Item value="sound audio mute" onSelect={run(() => ui.set({ sound: !sound }))}>
              <span className="icon">
                <SoundIcon on={!sound} />
              </span>
              Turn sound {sound ? 'off' : 'on'}
            </Command.Item>
          </Command.Group>
          <Command.Group heading="Elsewhere">
            <Command.Item value="email mail write" onSelect={run(() => (location.href = `mailto:${profile.email}`))}>
              <span className="icon">
                <MailIcon width={16} height={16} />
              </span>
              Email me
            </Command.Item>
            <Command.Item value="linkedin" onSelect={run(() => open_(profile.links.linkedin))}>
              <span className="icon">
                <LinkedInIcon width={15} height={15} />
              </span>
              LinkedIn
            </Command.Item>
            <Command.Item value="github code" onSelect={run(() => open_(profile.links.github))}>
              <span className="icon">
                <GitHubIcon width={15} height={15} />
              </span>
              GitHub
            </Command.Item>
          </Command.Group>
        </Command.List>
      </Command>
    </div>
  )
}

function open_(url: string) {
  window.open(url, '_blank', 'noopener,noreferrer')
}
