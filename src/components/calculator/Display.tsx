import { useEffect, useRef, useState } from 'react'
import { useCalculatorStore } from '../../store/calculator.store'
import { tokensToDisplay } from '../../lib/calculator/display'
import { getPreview } from '../../lib/calculator/evaluate'
import { buildCaretAtoms, cursorsEqual, endCursor } from '../../lib/calculator/cursor'
import type { Cursor } from '../../lib/calculator/types'

interface DisplayProps {
  showLabel?: boolean
}

const HINT_DURATION_MS = 5000

export function Display({ showLabel = false }: DisplayProps) {
  const tokens = useCalculatorStore((s) => s.tokens)
  const cursor = useCalculatorStore((s) => s.cursor)
  const setCursor = useCalculatorStore((s) => s.setCursor)
  const angleUnit = useCalculatorStore((s) => s.angleUnit)
  const error = useCalculatorStore((s) => s.error)
  const justEvaluated = useCalculatorStore((s) => s.justEvaluated)

  const [showHint, setShowHint] = useState(false)
  const hintTimer = useRef<number | undefined>(undefined)

  // Any actual edit to the expression hides the click hint immediately.
  useEffect(() => {
    setShowHint(false)
  }, [tokens])

  useEffect(() => {
    return () => {
      if (hintTimer.current) window.clearTimeout(hintTimer.current)
    }
  }, [])

  const showPreview = !error && (tokens.length > 1 || (tokens[0] && tokens[0].type !== 'num'))
  const preview = showPreview ? getPreview(tokens, angleUnit) : null
  const isEditable = !error && !justEvaluated
  const atoms = isEditable ? buildCaretAtoms(tokens) : []
  const end = endCursor(tokens)

  function pickCursor(pos: Cursor) {
    setCursor(pos)
    setShowHint(true)
    if (hintTimer.current) window.clearTimeout(hintTimer.current)
    hintTimer.current = window.setTimeout(() => setShowHint(false), HINT_DURATION_MS)
  }

  return (
    <div className="flex min-h-40 flex-col items-end justify-end gap-1 px-6 pb-4">
      {showLabel && <div className="w-full text-left text-xs text-neutral-500">Current expression</div>}
      {isEditable ? (
        <div
          // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- custom caret editor, a native input/textarea can't host per-character clickable spans
          role="textbox"
          tabIndex={0}
          aria-label="Current expression"
          onClick={() => pickCursor(end)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') pickCursor(end)
          }}
          className="w-full overflow-hidden whitespace-nowrap pb-5 text-right text-6xl font-base text-white"
        >
          {tokens.length === 0 && <span className="text-neutral-600">0</span>}
          {atoms.map((atom) => (
            <span key={atom.key} className="contents">
              {cursorsEqual(cursor, atom.before) && <Caret cursor={cursor} showHint={showHint} />}
              <button
                type="button"
                className="inline border-0 bg-transparent p-0 font-[inherit] text-inherit"
                onClick={(e) => {
                  e.stopPropagation()
                  const rect = e.currentTarget.getBoundingClientRect()
                  const isLeftHalf = e.clientX < rect.left + rect.width / 2
                  pickCursor(isLeftHalf ? atom.before : atom.after)
                }}
              >
                {atom.text}
              </button>
            </span>
          ))}
          {cursorsEqual(cursor, end) && <Caret cursor={cursor} showHint={showHint} />}
        </div>
      ) : (
        <div
          className={`w-full truncate text-right font-base ${
            error ? 'text-2xl text-red-400' : 'text-6xl text-white'
          }`}
        >
          {error ?? (tokens.length === 0 ? '0' : tokensToDisplay(tokens))}
        </div>
      )}
      <div className="min-h-6 w-full mt-0 truncate text-right text-2xl text-neutral-500">{preview}</div>
    </div>
  )
}

function Caret({ cursor, showHint }: { cursor: Cursor; showHint: boolean }) {
  return (
    <span
      key={`${cursor.token}-${cursor.char}`}
      ref={(el) => el?.scrollIntoView({ block: 'nearest', inline: 'nearest' })}
      className="relative inline-block h-[1em] w-0 align-text-bottom overflow-visible"
    >
      <span className="caret-blink absolute left-0 top-0 h-full w-[2px] -translate-x-1/2 bg-white" />
      {showHint && (
        <span className="absolute left-1/2 top-full -translate-x-1/2 pt-1">
          <CursorHintIcon />
        </span>
      )}
    </span>
  )
}

function CursorHintIcon() {
  return (
    <svg width="12" height="16" viewBox="0 0 14 20" fill="white">
      <path d="M7 0C7 0 14 8.5 14 11.5A7 7 0 1 1 0 11.5C0 8.5 7 0 7 0Z" />
    </svg>
  )
}
