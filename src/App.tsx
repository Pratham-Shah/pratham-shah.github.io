import { lazy, Suspense, useEffect, useState } from 'react'
import { ChessModal, useE4EasterEgg } from './extras/chess/ChessModal'
import { hasWebGL, quality } from './lib/device'
import { initScroll } from './lib/scroll'
import { About } from './sections/About'
import { Contact } from './sections/Contact'
import { Hero } from './sections/Hero'
import { Play } from './sections/Play'
import { Projects } from './sections/Projects'
import { Stack } from './sections/Stack'
import { Work } from './sections/Work'
import { CommandPalette } from './ui/CommandPalette'
import { Dock } from './ui/Dock'
import { useActiveSection, useRevealAll } from './ui/hooks'
import { RailNavigator } from './ui/RailNavigator'
import { Atmosphere, Toast } from './ui/Toast'
import { TopBar } from './ui/TopBar'

// three.js is the heaviest part of the page; text paints before it loads.
const Scene = lazy(() => import('./scene/Scene'))

const webgl = hasWebGL()
const tier = quality()

export default function App() {
  const [showScene, setShowScene] = useState(false)

  useRevealAll()
  useActiveSection()
  useE4EasterEgg()

  useEffect(() => {
    initScroll()
    if (!webgl) return
    // Let the first paint land, then bring in the cube.
    let cancelled = false
    const start = () => {
      const show = () => !cancelled && setShowScene(true)
      if ('requestIdleCallback' in window) requestIdleCallback(show, { timeout: 900 })
      else setTimeout(show, 200)
    }
    if (document.readyState === 'complete') start()
    else addEventListener('load', start, { once: true })
    return () => {
      cancelled = true
      removeEventListener('load', start)
    }
  }, [])

  return (
    <>
      <a className="skip-link" href="#work">
        Skip to content
      </a>
      <Atmosphere />
      <TopBar />
      <main className="shell">
        <Hero webgl={webgl} />
        <Work />
        <Projects />
        <Stack />
        <About />
        <Play webgl={webgl} />
        <Contact />
      </main>
      {webgl && <RailNavigator />}
      <Dock webgl={webgl} />
      {showScene && (
        <Suspense fallback={null}>
          <Scene quality={tier} />
        </Suspense>
      )}
      <CommandPalette />
      <ChessModal />
      <Toast />
    </>
  )
}
