import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import {
  CalcError,
  closeDanglingParens,
  evaluateTokens,
  trimTrailingOperator,
} from '../lib/calculator/evaluate'
import { formatResult, tokensToDisplay } from '../lib/calculator/display'
import { endCursor, joinWithCoalesce, splitAtCursor } from '../lib/calculator/cursor'
import type { AngleUnit, Cursor, FuncName, HistoryEntry, Token } from '../lib/calculator/types'

type TrigFuncName = 'sin' | 'cos' | 'tan'

const INVERSE_TRIG: Record<TrigFuncName, FuncName> = {
  sin: 'asin',
  cos: 'acos',
  tan: 'atan',
}

function isTrigFuncName(name: FuncName): name is TrigFuncName {
  return name === 'sin' || name === 'cos' || name === 'tan'
}

interface CalculatorState {
  tokens: Token[]
  cursor: Cursor
  angleUnit: AngleUnit
  mode: 'basic' | 'scientific'
  isInverse: boolean
  history: HistoryEntry[]
  isHistoryOpen: boolean
  error: string | null
  justEvaluated: boolean

  inputDigit: (digit: string) => void
  inputDecimal: () => void
  inputOperator: (op: '+' | '-' | '*' | '/' | '^') => void
  inputFunc: (name: 'sin' | 'cos' | 'tan' | 'log' | 'ln' | 'sqrt') => void
  inputConst: (name: 'pi' | 'e') => void
  inputParen: () => void
  inputPostfix: (op: 'fact') => void
  inputPercent: () => void
  backspace: () => void
  clear: () => void
  evaluate: () => void
  setCursor: (cursor: Cursor) => void
  toggleMode: () => void
  toggleAngleUnit: () => void
  toggleInverse: () => void
  toggleHistory: () => void
  applyHistoryEntry: (entry: HistoryEntry) => void
  clearHistory: () => void
}

function editAtCursor(
  state: CalculatorState,
  edit: (before: Token[], after: Token[]) => Token[] | null,
): Partial<CalculatorState> {
  const { before, after } = splitAtCursor(state.tokens, state.cursor)
  const newBefore = edit(before, after)
  if (newBefore === null) return {}
  const { tokens, cursor } = joinWithCoalesce(newBefore, after)
  return { tokens, cursor, error: null, justEvaluated: false }
}

export const useCalculatorStore = create<CalculatorState>()(
  devtools(
    (set, get) => ({
      tokens: [],
      cursor: { token: 0, char: 0 },
      angleUnit: 'deg',
      mode: 'basic',
      isInverse: false,
      history: [],
      isHistoryOpen: false,
      error: null,
      justEvaluated: false,

      inputDigit: (digit) =>
        set((state) => {
          if (state.justEvaluated) {
            return {
              tokens: [{ type: 'num', value: digit }],
              cursor: { token: 1, char: 0 },
              justEvaluated: false,
              error: null,
            }
          }
          return editAtCursor(state, (before) => {
            const b = [...before]
            const last = b[b.length - 1]
            if (last?.type === 'num') {
              b[b.length - 1] = { type: 'num', value: last.value + digit }
            } else {
              b.push({ type: 'num', value: digit })
            }
            return b
          })
        }),

      inputDecimal: () =>
        set((state) => {
          if (state.justEvaluated) {
            return {
              tokens: [{ type: 'num', value: '0.' }],
              cursor: { token: 1, char: 0 },
              justEvaluated: false,
              error: null,
            }
          }
          return editAtCursor(state, (before, after) => {
            const beforeLast = before[before.length - 1]
            const afterFirst = after[0]
            const hasDotBefore = beforeLast?.type === 'num' && beforeLast.value.includes('.')
            const hasDotAfter = afterFirst?.type === 'num' && afterFirst.value.includes('.')
            if (hasDotBefore || hasDotAfter) return null
            const b = [...before]
            const last = b[b.length - 1]
            if (last?.type === 'num') {
              b[b.length - 1] = { type: 'num', value: last.value + '.' }
            } else {
              b.push({ type: 'num', value: '0.' })
            }
            return b
          })
        }),

      inputOperator: (op) =>
        set((state) =>
          editAtCursor(state, (before) => {
            const b = [...before]
            const last = b[b.length - 1]
            if (last?.type === 'op') {
              b[b.length - 1] = { type: 'op', value: op }
            } else if (!last || last.type === 'lparen') {
              if (op !== '-') return null
              b.push({ type: 'op', value: op })
            } else {
              b.push({ type: 'op', value: op })
            }
            return b
          }),
        ),

      inputFunc: (name) =>
        set((state) => {
          const actualName = state.isInverse && isTrigFuncName(name) ? INVERSE_TRIG[name] : name
          return editAtCursor(state, (before) => [
            ...before,
            { type: 'func', name: actualName },
            { type: 'lparen' },
          ])
        }),

      inputConst: (name) =>
        set((state) => editAtCursor(state, (before) => [...before, { type: 'const', name }])),

      inputParen: () =>
        set((state) =>
          editAtCursor(state, (before) => {
            const openCount = before.filter((t) => t.type === 'lparen').length
            const closeCount = before.filter((t) => t.type === 'rparen').length
            const last = before[before.length - 1]
            const canClose =
              openCount > closeCount && !!last && last.type !== 'op' && last.type !== 'lparen'
            return [...before, canClose ? { type: 'rparen' } : { type: 'lparen' }]
          }),
        ),

      inputPostfix: (op) =>
        set((state) =>
          editAtCursor(state, (before) => {
            const last = before[before.length - 1]
            if (!last || last.type === 'op' || last.type === 'func' || last.type === 'lparen') return null
            return [...before, { type: 'postfix', op }]
          }),
        ),

      inputPercent: () =>
        set((state) => {
          const tokens = [...state.tokens]
          const lastIndex = tokens.length - 1
          const last = tokens[lastIndex]
          if (last?.type !== 'num') return {}

          const numberValue = Number.parseFloat(last.value)
          if (Number.isNaN(numberValue)) return {}

          let opIndex = -1
          let depth = 0
          for (let i = lastIndex - 1; i >= 0; i--) {
            const t = tokens[i]
            if (t.type === 'rparen') depth++
            else if (t.type === 'lparen') depth--
            else if (
              depth === 0 &&
              t.type === 'op' &&
              (t.value === '+' || t.value === '-' || t.value === '*' || t.value === '/')
            ) {
              opIndex = i
              break
            }
          }

          try {
            if (opIndex === -1) {
              tokens[lastIndex] = { type: 'num', value: formatResult(numberValue / 100) }
            } else {
              const opToken = tokens[opIndex]
              if (opToken.type === 'op' && (opToken.value === '+' || opToken.value === '-')) {
                const leftValue = evaluateTokens(tokens.slice(0, opIndex), state.angleUnit)
                tokens[lastIndex] = { type: 'num', value: formatResult((leftValue * numberValue) / 100) }
              } else {
                tokens[lastIndex] = { type: 'num', value: formatResult(numberValue / 100) }
              }
            }
          } catch {
            return {}
          }

          return { tokens, cursor: endCursor(tokens), error: null }
        }),

      backspace: () =>
        set((state) =>
          editAtCursor(state, (before) => {
            if (before.length === 0) return null
            const b = [...before]
            const last = b[b.length - 1]
            if (last.type === 'num' && last.value.length > 1) {
              b[b.length - 1] = { type: 'num', value: last.value.slice(0, -1) }
            } else if (last.type === 'lparen' && b[b.length - 2]?.type === 'func') {
              b.pop()
              b.pop()
            } else {
              b.pop()
            }
            return b
          }),
        ),

      clear: () => set({ tokens: [], cursor: { token: 0, char: 0 }, error: null, justEvaluated: false }),

      evaluate: () => {
        const state = get()
        if (state.tokens.length === 0) return
        try {
          const cleaned = closeDanglingParens(trimTrailingOperator(state.tokens))
          const resultStr = formatResult(evaluateTokens(cleaned, state.angleUnit))
          const entry: HistoryEntry = {
            id: crypto.randomUUID(),
            expression: tokensToDisplay(state.tokens),
            result: resultStr,
          }
          set({
            tokens: [{ type: 'num', value: resultStr }],
            cursor: { token: 1, char: 0 },
            history: [entry, ...state.history].slice(0, 50),
            error: null,
            justEvaluated: true,
          })
        } catch (err) {
          set({ error: err instanceof CalcError ? err.message : 'Error' })
        }
      },

      setCursor: (cursor) => set({ cursor }),

      toggleMode: () => set((state) => ({ mode: state.mode === 'basic' ? 'scientific' : 'basic' })),
      toggleAngleUnit: () => set((state) => ({ angleUnit: state.angleUnit === 'deg' ? 'rad' : 'deg' })),
      toggleInverse: () => set((state) => ({ isInverse: !state.isInverse })),
      toggleHistory: () => set((state) => ({ isHistoryOpen: !state.isHistoryOpen })),

      applyHistoryEntry: (entry) =>
        set({
          tokens: [{ type: 'num', value: entry.result }],
          cursor: { token: 1, char: 0 },
          isHistoryOpen: false,
          error: null,
          justEvaluated: true,
        }),

      clearHistory: () => set({ history: [] }),
    }),
    { name: 'calculator-store' },
  ),
)
