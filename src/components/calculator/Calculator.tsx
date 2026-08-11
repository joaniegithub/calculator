import { useState } from 'react'
import { useCalculatorStore } from '../../store/calculator.store'
import { Display } from './Display'
import { BasicPad } from './BasicPad'
import { ScientificPad } from './ScientificPad'
import { HistoryPanel } from './HistoryPanel'

export function Calculator() {
  const mode = useCalculatorStore((s) => s.mode)
  const toggleMode = useCalculatorStore((s) => s.toggleMode)
  const isHistoryOpen = useCalculatorStore((s) => s.isHistoryOpen)
  const toggleHistory = useCalculatorStore((s) => s.toggleHistory)
  const clearHistory = useCalculatorStore((s) => s.clearHistory)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const isScientific = mode === 'scientific'
  const padShape = isScientific ? 'pill' : 'circle'

  return (
    <div className="relative flex h-screen w-full max-w-sm flex-col overflow-hidden bg-black sm:h-[800px] sm:rounded-3xl sm:shadow-2xl">
      <header className="flex items-center justify-between px-4 pt-4">
        <button
          type="button"
          onClick={toggleHistory}
          aria-label="History"
          className="rounded-full p-2 text-neutral-400 hover:bg-neutral-800 hover:text-white"
        >
          <ClockIcon />
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-label="More options"
            className="rounded-full p-2 text-neutral-400 hover:bg-neutral-800 hover:text-white"
          >
            <KebabIcon />
          </button>
          {isMenuOpen && (
            <div className="absolute right-0 top-full z-20 mt-1 min-w-36 overflow-hidden rounded-xl bg-neutral-800 shadow-lg">
              <button
                type="button"
                onClick={() => {
                  clearHistory()
                  setIsMenuOpen(false)
                }}
                className="block w-full px-4 py-2 text-left text-sm text-neutral-200 hover:bg-neutral-700"
              >
                Clear history
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="flex flex-1 flex-col overflow-y-auto">
        {isHistoryOpen && <HistoryPanel />}
        <Display showLabel={isHistoryOpen} />
      </div>

      <button
        type="button"
        onClick={toggleMode}
        aria-label={isScientific ? 'Show basic calculator' : 'Show scientific calculator'}
        className="flex justify-start px-4 py-1 text-neutral-500 hover:text-neutral-300"
      >
        <DoubleChevronIcon expanded={isScientific} />
      </button>

      <div className="flex flex-col gap-2 p-4 pb-6">
        {isScientific && <ScientificPad />}
        <BasicPad shape={padShape} />
      </div>
    </div>
  )
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function KebabIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
      <circle cx="12" cy="5" r="1.5" />
      <circle cx="12" cy="12" r="1.5" />
      <circle cx="12" cy="19" r="1.5" />
    </svg>
  )
}

function DoubleChevronIcon({ expanded }: { expanded: boolean }) {
  const topPath = expanded ? 'M7 5l5 5 5-5' : 'M7 10l5-5 5 5'
  const bottomPath = expanded ? 'M7 19l5-5 5 5' : 'M7 14l5 5 5-5'
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5">
      <path d={topPath} strokeLinecap="round" strokeLinejoin="round" />
      <path d={bottomPath} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
