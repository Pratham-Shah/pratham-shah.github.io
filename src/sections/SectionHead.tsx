import type { ReactNode } from 'react'
import { faces, type FaceId } from '../content/profile'

export function SectionHead({ id, title, lede }: { id: FaceId; title: ReactNode; lede?: ReactNode }) {
  const i = faces.findIndex((f) => f.id === id)
  const face = faces[i]
  return (
    <header className="section-head">
      <span className="section-index reveal">
        <span className="sticker" aria-hidden />
        {String(i + 1).padStart(2, '0')} / {face.label}
      </span>
      <h2 className="section-title reveal" style={{ '--delay': '80ms' } as React.CSSProperties}>
        {title}
      </h2>
      {lede && (
        <p className="section-lede reveal" style={{ '--delay': '160ms' } as React.CSSProperties}>
          {lede}
        </p>
      )}
    </header>
  )
}
