import { Chess, type Square } from 'chess.js'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { stopScroll } from '../../lib/scroll'
import { ui, useUi } from '../../lib/store'
import { CloseIcon } from '../../ui/icons'
import { playKnock } from '../sound'
import { bestMove } from './engine'

const GLYPH: Record<string, string> = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' }
const FILES = 'abcdefgh'

/** Opens the board when someone types "e4" anywhere on the page. */
export function useE4EasterEgg() {
  useEffect(() => {
    let last = ''
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.closest('input, textarea, [contenteditable]') || e.metaKey || e.ctrlKey) return
      if (last === 'e' && e.key === '4' && !ui.get().chessOpen) {
        ui.set({ chessOpen: true })
        pendingOpening = 'e4'
      }
      last = e.key.toLowerCase()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])
}

let pendingOpening: string | null = null

export function ChessModal() {
  const open = useUi((s) => s.chessOpen)
  const game = useMemo(() => new Chess(), [])
  const [, force] = useState(0)
  const [selected, setSelected] = useState<Square | null>(null)
  const [thinking, setThinking] = useState(false)
  const [last, setLast] = useState<{ from: string; to: string } | null>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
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
    stopScroll(open)
    if (!open) return
    if (pendingOpening && game.history().length === 0) {
      play('e2', 'e4')
      ui.set({ toast: { id: Date.now(), text: '1. e4. Best by test. You found the easter egg.' } })
    }
    pendingOpening = null
    dialogRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && ui.set({ chessOpen: false })
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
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
    setSelected(piece && piece.color === 'w' ? sq : null)
  }

  let status = thinking ? 'Thinking…' : 'Your move. You are white.'
  if (game.isCheckmate()) status = game.turn() === 'w' ? 'Checkmate. The engine got you.' : 'Checkmate! You beat it.'
  else if (game.isDraw()) status = 'Draw.'
  else if (game.inCheck() && !thinking) status = 'Check!'

  return (
    <div className="overlay" onPointerDown={(e) => e.target === e.currentTarget && ui.set({ chessOpen: false })}>
      <div className="chess-modal glass" role="dialog" aria-modal="true" aria-labelledby="chess-title" tabIndex={-1} ref={dialogRef}>
        <div className="chess-head">
          <div>
            <h2 id="chess-title">A quick game?</h2>
            <p>I spent over a year building AI at Chess.com. This engine is a lot smaller.</p>
          </div>
          <button className="close-btn" aria-label="Close" onClick={() => ui.set({ chessOpen: false })}>
            <CloseIcon />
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
                target?.captured ? 'capture' : '',
              ].join(' ')
              return (
                <div key={sq} className={cls} role="gridcell" aria-label={`${sq}${p ? ` ${p.color === 'w' ? 'white' : 'black'} ${p.type}` : ''}`} onClick={() => onSquare(sq)}>
                  {p && <span className={`piece ${p.color}`}>{GLYPH[p.type]}</span>}
                  {f === 7 && <span className="coord rank">{8 - r}</span>}
                  {r === 7 && <span className="coord file">{FILES[f]}</span>}
                </div>
              )
            }),
          )}
        </div>
        <div className="chess-foot">
          <span aria-live="polite">{status}</span>
          <span style={{ display: 'flex', gap: 8 }}>
            <button
              className="btn btn-soft"
              disabled={thinking || game.history().length < 2}
              onClick={() => {
                game.undo()
                game.undo()
                setLast(null)
                setSelected(null)
                rerender()
              }}
            >
              Undo
            </button>
            <button
              className="btn btn-soft"
              onClick={() => {
                game.reset()
                setLast(null)
                setSelected(null)
                rerender()
              }}
            >
              New game
            </button>
          </span>
        </div>
      </div>
    </div>
  )
}
