import type { Piece } from '../content/works'

export type Row = { pieces: Piece[]; rest: number }

/* Splits pieces, in order, into rows whose proportions add up to about
   `target`. `rest` is the empty share that keeps a short last row from
   growing taller than the others. A piece left alone at the end joins the
   row before it. */
export function toRows(pieces: Piece[], target = 3): Row[] {
  const rows: Row[] = []
  let row: Piece[] = []
  let sum = 0
  for (const piece of pieces) {
    const ratio = piece.width / piece.height
    if (row.length > 0 && sum + ratio - target > target - sum) {
      rows.push({ pieces: row, rest: 0 })
      row = []
      sum = 0
    }
    row.push(piece)
    sum += ratio
  }
  if (row.length === 1 && rows.length > 0) rows[rows.length - 1].pieces.push(row[0])
  else if (row.length > 0) rows.push({ pieces: row, rest: Math.max(0, target * 0.85 - sum) })
  return rows
}
