import { useEffect, useRef, useState } from 'react'
import { projects } from '../content'
import { reducedMotion } from '../theme'
import { GlassFrame } from '../ui/GlassFrame'

const LINES = ['const doc = new Y.Doc()', 'const text = doc.getText("main")', 'const ws = new WebsocketProvider(url, room, doc)', '', '', '']
const A = 'text.insert(0, "fn run() {")'
const B = 'text.insert(11, " return ok }")'

function Editor() {
  const ref = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(reducedMotion ? A.length + B.length : 0)
  const [ran, setRan] = useState(false)
  const total = A.length + B.length

  useEffect(() => {
    if (reducedMotion) return
    let timer = 0
    let visible = false
    const tick = () => {
      setStep((s) => (s >= total + 36 ? 0 : s + 1))
      timer = window.setTimeout(tick, 68)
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

  const a = Math.min(step, A.length)
  const b = Math.max(0, Math.min(step - A.length, B.length))
  const lines = [...LINES]
  lines[4] = A.slice(0, a)
  lines[5] = B.slice(0, b)

  return (
    <div ref={ref} className="editor" aria-label="Two people editing one file">
      <div className="editor-bar">
        <span>main.ts</span>
        <button type="button" className="text-btn" onClick={() => setRan(true)}>
          Run
        </button>
      </div>
      <pre>
        {lines.map((line, i) => (
          <div key={i} className="code-line">
            <span className="ln">{i + 1}</span>
            <span>{line}</span>
            {i === 4 && step <= A.length + 1 && <span className="caret caret-a">A</span>}
            {i === 5 && step > A.length - 1 && <span className="caret caret-b">B</span>}
          </div>
        ))}
      </pre>
      {ran && (
        <div className="editor-out" role="status">
          <span>2 cursors, one document. Sandbox ready.</span>
          <button type="button" className="text-btn" onClick={() => setRan(false)} aria-label="Close output">
            Close
          </button>
        </div>
      )}
    </div>
  )
}

function Xray() {
  const [seam, setSeam] = useState(62)
  const both = seam > 48
  return (
    <div className="xray">
      <div className="xray-fig" aria-hidden="true">
        <div className="xray-grid">
          {Array.from({ length: 48 }, (_, i) => (
            <span key={i} style={{ opacity: 0.25 + ((i * 17) % 7) / 10 }} />
          ))}
        </div>
        <div className="xray-patient" style={{ opacity: both ? 1 : 0.28 }}>
          <span />
          <span />
          <span />
          <span />
        </div>
        <div className="xray-model">
          <span>InceptionResNetV2</span>
          <span>CNN-RNN</span>
          <span className={both ? 'is-on' : ''}>DAFT CNN</span>
        </div>
      </div>
      <label className="xray-seam">
        <span className="xray-readout">{both ? 'With patient data' : 'Image only'}</span>
        <input
          type="range"
          min={8}
          max={92}
          value={seam}
          aria-valuetext={both ? 'With patient data' : 'Image only'}
          onChange={(e) => setSeam(Number(e.target.value))}
        />
      </label>
    </div>
  )
}

export function Projects() {
  return (
    <section id="projects" className="block projects" aria-label="Projects">
      <p className="label">Projects</p>
      <div className="project-grid">
        <article>
          <GlassFrame>
            <Editor />
          </GlassFrame>
          <h2>{projects[0].name}</h2>
          <p>{projects[0].text}</p>
          <p className="tools">{projects[0].tools}</p>
        </article>
        <article>
          <GlassFrame>
            <Xray />
          </GlassFrame>
          <h2>{projects[1].name}</h2>
          <p>{projects[1].text}</p>
          <p className="tools">{projects[1].tools}</p>
        </article>
      </div>
    </section>
  )
}
