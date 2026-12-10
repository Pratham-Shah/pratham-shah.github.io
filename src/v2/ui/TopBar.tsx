import { Switch, Toolbar } from 'glisse'
import { setTheme, useTheme } from '../theme'

export function TopBar() {
  const theme = useTheme()
  return (
    <header className="topbar">
      <Toolbar
        aria-label="Site"
        items={[
          <a key="mark" className="topbar-mark" href="#top" aria-label="Pratham Shah, back to top">
            PS
          </a>,
          'spacer',
          [
            { label: 'Resume', href: '/resume/' },
            { label: 'Email', href: 'mailto:ps4896@nyu.edu' },
          ],
          <label key="theme" className="topbar-theme">
            <span className="topbar-theme-label">Dark</span>
            <Switch
              aria-label="Dark mode"
              checked={theme === 'dark'}
              onCheckedChange={(on) => setTheme(on ? 'dark' : 'light')}
            />
          </label>,
        ]}
      />
    </header>
  )
}
