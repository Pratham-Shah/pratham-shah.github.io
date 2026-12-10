import { useEffect, useRef, useState } from 'react'
import { Button, Glass, SegmentedControl } from 'glisse'
import { projects } from '../content'

// A tiny scripted "multiplayer" editor: two remote cursors type into the file.
const BASE = [
  'def schedule(shifts, staff):',
  '    model = cp_model.CpModel()',
  '    x = {(s, p): model.NewBoolVar(f"{s}-{p}")',
  '         for s in shifts for p in staff}',
  '',
  '',
  '    return solve(model, x)',
]
const ANA = '    for s in shifts:'
const BEN = '        model.AddExactlyOne(x[s, p] for p in staff)'
const OUTPUT = ['$ python schedule.py', 'Solving 7 shifts across 4 staff', 'OPTIMAL: every shift covered once']

function Editor() {
  const ref = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)
  const [ran, setRan] = useState(false)
  const total = ANA.length + BEN.length

  useEffect(() => {
    let timer = 0
    let visible = false
    const tick = () => {
      setStep((s) => (s >= total + 40 ? 0 : s + 1))
      timer = window.setTimeout(tick, 70)
    }
    const io = new IntersectionObserver(([e]) => {
      const was = visible
      visible = e.isIntersecting
      if (visible && !was) tick()
      if (!visible) clearTimeout(timer)
    })
    io.observe(ref.current!)
    return () => {
      io.disconnect()
      clearTimeout(timer)
    }
  }, [total])

  const a = Math.min(step, ANA.length)
  const b = Math.max(0, Math.min(step - ANA.length, BEN.length))
  const lines = [...BASE]
  lines[4] = ANA.slice(0, a)
  lines[5] = BEN.slice(0, b)

  return (
    <div ref={ref} className="editor" aria-label="Animated demo of two people editing the same file">
      <div className="editor-bar">
        <span className="editor-file">schedule.py</span>
        <span className="editor-people">
          <span className="who" style={{ background: '#FF453A' }}>Ana</span>
          <span className="who" style={{ background: '#0A84FF' }}>Ben</span>
          <span className="who you">You</span>
        </span>
        <Button size="sm" variant="filled" onClick={() => setRan(true)}>
          Run
        </Button>
      </div>
      <pre className="editor-code">
        {lines.map((l, i) => (
          <div key={i} className="code-line">
            <span className="ln">{i + 1}</span>
            <span>{l}</span>
            {i === 4 && step <= ANA.length + 2 && <span className="caret" style={{ background: '#FF453A' }} data-name="Ana" />}
            {i === 5 && step > ANA.length - 2 && <span className="caret" style={{ background: '#0A84FF' }} data-name="Ben" />}
          </div>
        ))}
      </pre>
      {ran && (
        <Glass className="editor-out" variant="regular">
          {OUTPUT.map((o) => (
            <div key={o}>{o}</div>
          ))}
          <button className="editor-close" onClick={() => setRan(false)} aria-label="Close output">
            ×
          </button>
        </Glass>
      )}
    </div>
  )
}

function Pipeline() {
  const [mode, setMode] = useState('both')
  const both = mode === 'both'
  return (
    <div className="pipe">
      <SegmentedControl
        size="sm"
        aria-label="Model inputs"
        items={[
          { value: 'image', label: 'Image only' },
          { value: 'both', label: 'With patient data' },
        ]}
        value={mode}
        onValueChange={setMode}
      />
      <svg className="pipe-svg" viewBox="0 0 560 220" aria-hidden="true">
        <path className="pipe-wire on" d="M150 70 C 210 70, 210 110, 262 110" />
        <path className={`pipe-wire${both ? ' on' : ''}`} d="M150 150 C 210 150, 210 110, 262 110" />
        <path className="pipe-wire on" d="M410 110 L 452 110" />
      </svg>
      <div className="pipe-nodes">
        <Glass className="pipe-node n-img">X-ray image</Glass>
        <Glass className={`pipe-node n-pt${both ? '' : ' is-off'}`}>Patient data</Glass>
        <Glass className="pipe-node n-model">
          <span>InceptionResNetV2</span>
          <span>CNN-RNN</span>
          <span>DAFT CNN</span>
        </Glass>
        <Glass className="pipe-node n-out" tint="#0A84FF">
          Diagnosis
        </Glass>
      </div>
    </div>
  )
}

export function Projects() {
  return (
    <section id="projects" className="projects" aria-label="Projects">
      <p className="eyebrow">Projects</p>
      <div className="projects-grid">
        <article className="project">
          <Editor />
          <h3>{projects[0].name}</h3>
          <p>{projects[0].text}</p>
          <p className="project-tools">{projects[0].tools}</p>
        </article>
        <article className="project">
          <Pipeline />
          <h3>{projects[1].name}</h3>
          <p>{projects[1].text}</p>
          <p className="project-tools">{projects[1].tools}</p>
        </article>
      </div>
    </section>
  )
}
