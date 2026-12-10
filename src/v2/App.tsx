import { Hero } from './sections/Hero'
import { Story } from './sections/Story'
import { Work } from './sections/Work'
import { Projects } from './sections/Projects'
import { Life } from './sections/Life'
import { Contact } from './sections/Contact'
import { TopBar } from './ui/TopBar'
import { Dock } from './ui/Dock'

export function App() {
  return (
    <>
      <TopBar />
      <main>
        <Hero />
        <Story />
        <Work />
        <Projects />
        <Life />
        <Contact />
      </main>
      <Dock />
    </>
  )
}
