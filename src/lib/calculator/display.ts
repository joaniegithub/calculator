import type { FuncName, Token } from './types'

const OP_SYMBOL: Record<'+' | '-' | '*' | '/' | '^', string> = {
  '+': '+',
  '-': '−',
  '*': '×',
  '/': '÷',
  '^': '^',
}

const FUNC_LABEL: Record<FuncName, string> = {
  sin: 'sin',
  cos: 'cos',
  tan: 'tan',
  asin: 'sin⁻¹',
  acos: 'cos⁻¹',
  atan: 'tan⁻¹',
  log: 'log',
  ln: 'ln',
  sqrt: '√',
}

const CONST_LABEL: Record<'pi' | 'e', string> = {
  pi: 'π',
  e: 'e',
}

export function tokenLabel(token: Token): string {
  switch (token.type) {
    case 'num':
      return token.value
    case 'op':
      return OP_SYMBOL[token.value]
    case 'lparen':
      return '('
    case 'rparen':
      return ')'
    case 'func':
      return FUNC_LABEL[token.name]
    case 'const':
      return CONST_LABEL[token.name]
    case 'postfix':
      return '!'
  }
}

export function tokensToDisplay(tokens: Token[]): string {
  return tokens.map(tokenLabel).join('')
}

export function formatResult(value: number): string {
  if (!Number.isFinite(value)) return 'Error'
  const normalized = Object.is(value, -0) ? 0 : value
  const rounded = Math.round(normalized * 1e10) / 1e10
  return rounded.toString()
}
