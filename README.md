# pratham-shah.github.io

Personal site of Pratham Shah. A scrambled glass Rubik's cube solves itself as you scroll; each of its six faces is a section of the page, and once solved it docks beside the content as a navigator.

**Live:** https://pratham-shah.github.io

## Run it

```sh
npm install
npm run dev      # http://localhost:5173
npm test         # cube engine and free-play tests
npm run build    # type-check and build to dist/
```

Deploy with `npm run deploy`: it tests, builds, and pushes `dist/` to the `gh-pages` branch, which GitHub Pages serves.

To deploy automatically on every push instead, grant the GitHub CLI the workflow scope (`gh auth refresh -s workflow`), move `scripts/github-pages-workflow.yml` to `.github/workflows/deploy.yml`, push, and set Pages to build from GitHub Actions.

## Editing content

Every word on the site comes from [`src/content/profile.ts`](src/content/profile.ts): roles, metrics, projects, skills, education and the About copy. The main page and the printable resume view (`/resume/`) both read from it.

## How it works

| Path | What it does |
| --- | --- |
| `src/cube/` | Pure cube model: state, notation, the precomputed hero solve (`poseAt(t)` maps scroll progress to a pose), and the free-play controller. No rendering, fully unit-tested. |
| `src/scene/` | One fixed, transparent WebGL canvas (react-three-fiber). Each frame it measures DOM "stages" (hero, rail, dock slot, play area) and flies the cube between them. Renders on demand only. |
| `src/sections/` | The page content as ordinary semantic DOM, so it reads fine without the 3D layer. |
| `src/ui/` | Dock (liquid-glass refraction in Chromium), rail navigator, command palette (⌘K), counters. |
| `src/extras/` | Synthesised sound effects and the chess easter egg (type `e4` anywhere). |

Fallbacks: without WebGL the cube is a static SVG; with `prefers-reduced-motion` the cube starts solved and nothing scrubs.
