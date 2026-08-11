import type { AngleUnit, FuncName, Token } from './types'
import { formatResult } from './display'

export class CalcError extends Error {}

interface ParseResult {
  value: number
  index: number
}

export function evaluateTokens(tokens: Token[], angleUnit: AngleUnit): number {
  if (tokens.length === 0) throw new CalcError('Empty expression')
  const { value, index } = parseExpr(tokens, 0, angleUnit)
  if (index !== tokens.length) throw new CalcError('Syntax error')
  return value
}

function startsAtom(token: Token | undefined): boolean {
  if (!token) return false
  return token.type === 'num' || token.type === 'const' || token.type === 'func' || token.type === 'lparen'
}

function parseExpr(tokens: Token[], pos: number, angleUnit: AngleUnit): ParseResult {
  let { value, index } = parseTerm(tokens, pos, angleUnit)
  while (index < tokens.length) {
    const t = tokens[index]
    if (t.type === 'op' && (t.value === '+' || t.value === '-')) {
      const rhs = parseTerm(tokens, index + 1, angleUnit)
      value = t.value === '+' ? value + rhs.value : value - rhs.value
      index = rhs.index
    } else {
      break
    }
  }
  return { value, index }
}

function parseTerm(tokens: Token[], pos: number, angleUnit: AngleUnit): ParseResult {
  let { value, index } = parseFactor(tokens, pos, angleUnit)
  while (index < tokens.length) {
    const t = tokens[index]
    if (t.type === 'op' && (t.value === '*' || t.value === '/')) {
      const rhs = parseFactor(tokens, index + 1, angleUnit)
      if (t.value === '/' && rhs.value === 0) throw new CalcError('Cannot divide by zero')
      value = t.value === '*' ? value * rhs.value : value / rhs.value
      index = rhs.index
    } else if (startsAtom(t)) {
      const rhs = parseFactor(tokens, index, angleUnit)
      value = value * rhs.value
      index = rhs.index
    } else {
      break
    }
  }
  return { value, index }
}

function parseFactor(tokens: Token[], pos: number, angleUnit: AngleUnit): ParseResult {
  const base = parseUnary(tokens, pos, angleUnit)
  const t = tokens[base.index]
  if (t && t.type === 'op' && t.value === '^') {
    const exp = parseFactor(tokens, base.index + 1, angleUnit)
    return { value: Math.pow(base.value, exp.value), index: exp.index }
  }
  return base
}

function parseUnary(tokens: Token[], pos: number, angleUnit: AngleUnit): ParseResult {
  const t = tokens[pos]
  if (t && t.type === 'op' && t.value === '-') {
    const inner = parseUnary(tokens, pos + 1, angleUnit)
    return { value: -inner.value, index: inner.index }
  }
  return parsePostfix(tokens, pos, angleUnit)
}

function parsePostfix(tokens: Token[], pos: number, angleUnit: AngleUnit): ParseResult {
  let { value, index } = parseAtom(tokens, pos, angleUnit)
  let next = tokens[index]
  while (next && next.type === 'postfix') {
    value = factorial(value)
    index += 1
    next = tokens[index]
  }
  return { value, index }
}

function factorial(n: number): number {
  if (n < 0 || Math.floor(n) !== n) throw new CalcError('Invalid input')
  let result = 1
  for (let i = 2; i <= n; i++) result *= i
  return result
}

function toRadians(value: number, angleUnit: AngleUnit): number {
  return angleUnit === 'deg' ? (value * Math.PI) / 180 : value
}

function toDegrees(value: number, angleUnit: AngleUnit): number {
  return angleUnit === 'deg' ? (value * 180) / Math.PI : value
}

function parseAtom(tokens: Token[], pos: number, angleUnit: AngleUnit): ParseResult {
  const t = tokens[pos]
  if (!t) throw new CalcError('Unexpected end of expression')

  if (t.type === 'num') {
    const value = Number.parseFloat(t.value)
    if (Number.isNaN(value)) throw new CalcError('Invalid number')
    return { value, index: pos + 1 }
  }

  if (t.type === 'const') {
    return { value: t.name === 'pi' ? Math.PI : Math.E, index: pos + 1 }
  }

  if (t.type === 'lparen') {
    const inner = parseExpr(tokens, pos + 1, angleUnit)
    if (tokens[inner.index]?.type !== 'rparen') throw new CalcError('Mismatched parentheses')
    return { value: inner.value, index: inner.index + 1 }
  }

  if (t.type === 'func') {
    const open = tokens[pos + 1]
    if (open?.type !== 'lparen') throw new CalcError('Expected ( after function')
    const inner = parseExpr(tokens, pos + 2, angleUnit)
    if (tokens[inner.index]?.type !== 'rparen') throw new CalcError('Mismatched parentheses')
    return { value: applyFunc(t.name, inner.value, angleUnit), index: inner.index + 1 }
  }

  throw new CalcError('Unexpected token')
}

function applyFunc(name: FuncName, arg: number, angleUnit: AngleUnit): number {
  switch (name) {
    case 'sin':
      return Math.sin(toRadians(arg, angleUnit))
    case 'cos':
      return Math.cos(toRadians(arg, angleUnit))
    case 'tan':
      return Math.tan(toRadians(arg, angleUnit))
    case 'asin':
      if (arg < -1 || arg > 1) throw new CalcError('Invalid input')
      return toDegrees(Math.asin(arg), angleUnit)
    case 'acos':
      if (arg < -1 || arg > 1) throw new CalcError('Invalid input')
      return toDegrees(Math.acos(arg), angleUnit)
    case 'atan':
      return toDegrees(Math.atan(arg), angleUnit)
    case 'log':
      if (arg <= 0) throw new CalcError('Invalid input')
      return Math.log10(arg)
    case 'ln':
      if (arg <= 0) throw new CalcError('Invalid input')
      return Math.log(arg)
    case 'sqrt':
      if (arg < 0) throw new CalcError('Invalid input')
      return Math.sqrt(arg)
  }
}

export function trimTrailingOperator(tokens: Token[]): Token[] {
  const result = [...tokens]
  while (result.length > 0) {
    const last = result[result.length - 1]
    if (last.type === 'op' || last.type === 'func') {
      result.pop()
    } else {
      break
    }
  }
  return result
}

export function closeDanglingParens(tokens: Token[]): Token[] {
  let depth = 0
  for (const t of tokens) {
    if (t.type === 'lparen') depth++
    if (t.type === 'rparen') depth--
  }
  if (depth <= 0) return tokens
  return [...tokens, ...Array.from({ length: depth }, () => ({ type: 'rparen' as const }))]
}

export function getPreview(tokens: Token[], angleUnit: AngleUnit): string | null {
  if (tokens.length === 0) return null
  try {
    const cleaned = closeDanglingParens(trimTrailingOperator(tokens))
    if (cleaned.length === 0) return null
    return formatResult(evaluateTokens(cleaned, angleUnit))
  } catch {
    return null
  }
}
