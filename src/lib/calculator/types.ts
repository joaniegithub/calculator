export type FuncName = 'sin' | 'cos' | 'tan' | 'asin' | 'acos' | 'atan' | 'log' | 'ln' | 'sqrt'

export type Token =
  | { type: 'num'; value: string }
  | { type: 'op'; value: '+' | '-' | '*' | '/' | '^' }
  | { type: 'lparen' }
  | { type: 'rparen' }
  | { type: 'func'; name: FuncName }
  | { type: 'const'; name: 'pi' | 'e' }
  | { type: 'postfix'; op: 'fact' }

export type AngleUnit = 'deg' | 'rad'

export interface Cursor {
  token: number
  char: number
}

export interface HistoryEntry {
  id: string
  expression: string
  result: string
}
