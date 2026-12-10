import type { Chess, Move } from 'chess.js'

const VALUE: Record<string, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 }

/** Material plus a small pull toward the centre for minor pieces and pawns. */
export function evaluate(game: Chess): number {
  let score = 0
  const board = game.board()
  for (let r = 0; r < 8; r++)
    for (let f = 0; f < 8; f++) {
      const p = board[r][f]
      if (!p) continue
      const centre = 3.5 - Math.max(Math.abs(f - 3.5), Math.abs(r - 3.5))
      const bonus = p.type === 'n' || p.type === 'b' ? centre * 10 : p.type === 'p' ? centre * 6 : 0
      const advance = p.type === 'p' ? (p.color === 'w' ? 6 - r : r - 1) * 4 : 0
      const v = VALUE[p.type] + bonus + advance
      score += p.color === 'w' ? v : -v
    }
  return score
}

function ordered(game: Chess): Move[] {
  return game.moves({ verbose: true }).sort((a, b) => (b.captured ? VALUE[b.captured] : 0) - (a.captured ? VALUE[a.captured] : 0))
}

function search(game: Chess, depth: number, alpha: number, beta: number, maximise: boolean): number {
  if (game.isCheckmate()) return maximise ? -100000 - depth : 100000 + depth
  if (game.isDraw() || game.isStalemate()) return 0
  if (depth === 0) return evaluate(game)
  const moves = ordered(game)
  if (maximise) {
    let best = -Infinity
    for (const m of moves) {
      game.move(m)
      best = Math.max(best, search(game, depth - 1, alpha, beta, false))
      game.undo()
      alpha = Math.max(alpha, best)
      if (beta <= alpha) break
    }
    return best
  }
  let best = Infinity
  for (const m of moves) {
    game.move(m)
    best = Math.min(best, search(game, depth - 1, alpha, beta, true))
    game.undo()
    beta = Math.min(beta, best)
    if (beta <= alpha) break
  }
  return best
}

/** Best move for the side to move, with a little randomness among equals. */
export function bestMove(game: Chess, depth = 2): Move | null {
  const moves = ordered(game)
  if (!moves.length) return null
  const white = game.turn() === 'w'
  let best: Move[] = []
  let bestScore = white ? -Infinity : Infinity
  for (const m of moves) {
    game.move(m)
    const s = search(game, depth - 1, -Infinity, Infinity, !white) + Math.random() * 8
    game.undo()
    if (white ? s > bestScore : s < bestScore) {
      bestScore = s
      best = [m]
    } else if (s === bestScore) best.push(m)
  }
  return best[Math.floor(Math.random() * best.length)] ?? moves[0]
}
