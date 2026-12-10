import { useEffect, useState } from 'react'
import { TabBar } from 'glisse'

const I = (d: string) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
)

const ITEMS = [
  { value: 'top', label: 'Intro', icon: I('M4 5h7v7H4zM13 5h7v7h-7zM4 14h7v5H4zM13 14h7v5h-7z') },
  { value: 'work', label: 'Work', icon: I('M4 8h16v11H4zM9 8V5h6v3M4 13h16') },
  { value: 'projects', label: 'Projects', icon: I('M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16') },
  { value: 'life', label: 'Outside', icon: I('M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM5 6.5c3 2 3 9 0 11M19 6.5c-3 2-3 9 0 11') },
  { value: 'contact', label: 'Contact', icon: I('M4 6h16v12H4zM4 7l8 6 8-6') },
]

export function Dock() {
  const [value, setValue] = useState('top')
  useEffect(() => {
    const onScroll = () => {
      let current = 'top'
      for (const it of ITEMS) {
        const el = document.getElementById(it.value)
        if (el && el.getBoundingClientRect().top < innerHeight * 0.5) current = it.value
      }
      setValue(current)
    }
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    return () => removeEventListener('scroll', onScroll)
  }, [])
  return (
    <nav className="dock" aria-label="Sections">
      <TabBar
        items={ITEMS.map((i) => ({ ...i, href: `#${i.value}` }))}
        value={value}
        onValueChange={(v) => {
          setValue(v)
          document.getElementById(v)?.scrollIntoView({ behavior: 'smooth' })
        }}
      />
    </nav>
  )
}
