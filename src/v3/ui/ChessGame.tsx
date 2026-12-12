import { Chess, type Square } from 'chess.js'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { bestMove } from '../../extras/chess/engine'
import { playKnock } from '../sound'
import { setChess, useChess } from './flags'

const GLYPH: Record<string, string> = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' }
const FILES = 'abcdefgh'

export function ChessGame() {
  const open = useChess()
  const game = useMemo(() => new Chess(), [])
  const [, force] = useState(0)
  const [selected, setSelected] = useState<Square | null>(null)
  const [thinking, setThinking] = useState(false)
  const [last, setLast] = useState<{ from: string; to: string } | null>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const opening = useRef<string | null>(null)
  const rerender = () => force((n) => n + 1)

  const engineReply = useCallback(() => {
    if (game.isGameOver()) return
    setThinking(true)
    setTimeout(() => {
      const m = bestMove(game, 2)
      if (m) {
        const done = game.move(m)
        setLast({ from: done.from, to: done.to })
        playKnock(!!done.captured)
      }
      setThinking(false)
      rerender()
    }, 380)
  }, [game])

  const play = useCallback(
    (from: Square, to: Square) => {
      try {
        const m = game.move({ from, to, promotion: 'q' })
        setLast({ from: m.from, to: m.to })
        playKnock(!!m.captured)
        setSelected(null)
        rerender()
        engineReply()
        return true
      } catch {
        return false
      }
    },
    [game, engineReply],
  )

  useEffect(() => {
    let lastKey = ''
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.closest('input, textarea, [contenteditable]') || e.metaKey || e.ctrlKey) return
      if (lastKey === 'e' && e.key === '4') {
        opening.current = 'e4'
        setChess(true)
      }
      lastKey = e.key.toLowerCase()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    if (opening.current && game.history().length === 0) play('e2', 'e4')
    opening.current = null
    dialogRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setChess(false)
    }
    addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      removeEventListener('keydown', onKey)
    }
  }, [open, game, play])

  if (!open) return null

  const targets = selected ? game.moves({ square: selected, verbose: true }) : []
  const board = game.board()
  const onSquare = (sq: Square) => {
    if (thinking || game.isGameOver() || game.turn() !== 'w') return
    const piece = game.get(sq)
    if (selected && targets.some((t) => t.to === sq)) {
      play(selected, sq)
      return
    }
    setSelected(piece?.color === 'w' ? sq : null)
  }

  let status = thinking ? 'Thinking.' : 'You are white.'
  if (game.isCheckmate()) status = game.turn() === 'w' ? 'Checkmate.' : 'Checkmate. You won.'
  else if (game.isDraw()) status = 'Draw.'
  else if (game.inCheck() && !thinking) status = 'Check.'

  return (
    <div className="overlay" onPointerDown={(e) => e.target === e.currentTarget && setChess(false)}>
      <div className="chess" role="dialog" aria-modal="true" aria-labelledby="chess-title" tabIndex={-1} ref={dialogRef}>
        <div className="chess-head">
          <div>
            <h2 id="chess-title">A small engine</h2>
            <p>I worked on the real one at Chess.com.</p>
          </div>
          <button type="button" className="text-btn" onClick={() => setChess(false)}>
            Close
          </button>
        </div>
        <div className="board" role="grid" aria-label="Chess board">
          {board.map((row, r) =>
            row.map((p, f) => {
              const sq = `${FILES[f]}${8 - r}` as Square
              const target = targets.find((t) => t.to === sq)
              const cls = [
                'sq',
                (r + f) % 2 ? 'dark' : '',
                selected === sq ? 'sel' : '',
                last && (last.from === sq || last.to === sq) ? 'last' : '',
                target ? 'target' : '',
              ]
                .filter(Boolean)
                .join(' ')
              return (
                <button key={sq} type="button" className={cls} aria-label={sq} onClick={() => onSquare(sq)}>
                  {p && <span className={p.color}>{GLYPH[p.type]}</span>}
                </button>
              )
            }),
          )}
        </div>
        <div className="chess-foot">
          <span aria-live="polite">{status}</span>
          <button
            type="button"
            className="text-btn"
            onClick={() => {
              game.reset()
              setLast(null)
              setSelected(null)
              rerender()
            }}
          >
            New game
          </button>
        </div>
      </div>
    </div>
  )
}
