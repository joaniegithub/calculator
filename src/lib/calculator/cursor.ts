import { tokenLabel } from './display'
import type { Cursor, Token } from './types'

export function splitAtCursor(tokens: Token[], cursor: Cursor): { before: Token[]; after: Token[] } {
  const { token: ti, char: ci } = cursor
  if (ci === 0) {
    return { before: tokens.slice(0, ti), after: tokens.slice(ti) }
  }

  const t = tokens[ti]
  if (t?.type !== 'num') {
    return { before: tokens.slice(0, ti), after: tokens.slice(ti) }
  }

  const left = t.value.slice(0, ci)
  const right = t.value.slice(ci)
  const before = [...tokens.slice(0, ti), ...(left ? [{ type: 'num' as const, value: left }] : [])]
  const after = [...(right ? [{ type: 'num' as const, value: right }] : []), ...tokens.slice(ti + 1)]
  return { before, after }
}

export function joinWithCoalesce(before: Token[], after: Token[]): { tokens: Token[]; cursor: Cursor } {
  const last = before[before.length - 1]
  const first = after[0]
  if (last?.type === 'num' && first?.type === 'num') {
    const merged: Token = { type: 'num', value: last.value + first.value }
    const tokens = [...before.slice(0, -1), merged, ...after.slice(1)]
    return { tokens, cursor: { token: before.length - 1, char: last.value.length } }
  }
  return { tokens: [...before, ...after], cursor: { token: before.length, char: 0 } }
}

export function endCursor(tokens: Token[]): Cursor {
  return { token: tokens.length, char: 0 }
}

export interface CaretAtom {
  key: string
  text: string
  before: Cursor
  after: Cursor
}

export function buildCaretAtoms(tokens: Token[]): CaretAtom[] {
  const atoms: CaretAtom[] = []
  let i = 0
  while (i < tokens.length) {
    const t = tokens[i]

    if (t.type === 'func' && tokens[i + 1]?.type === 'lparen') {
      atoms.push({
        key: `f${i}`,
        text: tokenLabel(t) + '(',
        before: { token: i, char: 0 },
        after: { token: i + 2, char: 0 },
      })
      i += 2
      continue
    }

    if (t.type === 'num') {
      for (let c = 0; c < t.value.length; c++) {
        const nextIsEnd = c + 1 === t.value.length
        atoms.push({
          key: `n${i}_${c}`,
          text: t.value[c],
          before: { token: i, char: c },
          after: nextIsEnd ? { token: i + 1, char: 0 } : { token: i, char: c + 1 },
        })
      }
      i += 1
      continue
    }

    atoms.push({
      key: `t${i}`,
      text: tokenLabel(t),
      before: { token: i, char: 0 },
      after: { token: i + 1, char: 0 },
    })
    i += 1
  }
  return atoms
}

export function cursorsEqual(a: Cursor, b: Cursor): boolean {
  return a.token === b.token && a.char === b.char
}
