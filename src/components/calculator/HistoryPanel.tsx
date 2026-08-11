import { useCalculatorStore } from '../../store/calculator.store'

export function HistoryPanel() {
  const history = useCalculatorStore((s) => s.history)
  const applyHistoryEntry = useCalculatorStore((s) => s.applyHistoryEntry)
  const toggleHistory = useCalculatorStore((s) => s.toggleHistory)

  return (
    <div>
      {history.length === 0 ? (
        <p className="px-6 py-6 text-right text-sm text-neutral-500">No history yet</p>
      ) : (
        <ul>
          {history.map((entry) => (
            <li key={entry.id}>
              <button
                type="button"
                onClick={() => applyHistoryEntry(entry)}
                className="flex w-full flex-col items-end px-6 py-2 text-right hover:bg-neutral-900"
              >
                <span className="text-sm text-neutral-500">{entry.expression}</span>
                <span className="text-lg text-neutral-300">{entry.result}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <button
        type="button"
        onClick={toggleHistory}
        aria-label="Close history"
        className="flex w-full justify-center py-2"
      >
        <span className="h-1 w-10 rounded-full bg-neutral-700" />
      </button>
    </div>
  )
}
