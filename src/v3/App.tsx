import { Folders } from './sections/Folders'
import { Projects } from './sections/Projects'
import { Contact, Life, Mast, Story } from './sections/Text'
import { ChessGame } from './ui/ChessGame'
import { CommandPalette } from './ui/CommandPalette'

export function App() {
  return (
    <>
      <Mast />
      <main>
        <Story />
        <Folders />
        <Projects />
        <Life />
        <Contact />
      </main>
      <CommandPalette />
      <ChessGame />
    </>
  )
}
