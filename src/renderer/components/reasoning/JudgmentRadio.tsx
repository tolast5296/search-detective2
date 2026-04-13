import { useCallback } from 'react'
import type { ComparisonAnswer } from '@common/game-types'
import uiText from '@renderer/data/cross-reference-ui-text.json'

interface JudgmentRadioProps {
  rowId: string
  currentJudgment: ComparisonAnswer | null
  onJudge: (rowId: string, judgment: ComparisonAnswer) => void
  disabled?: boolean
}

const JUDGMENT_OPTIONS: { value: ComparisonAnswer; color: string }[] = [
  { value: 'match', color: 'var(--color-semantic-success, #2E8B57)' },
  { value: 'mismatch', color: 'var(--color-semantic-error, #C56C39)' },
  { value: 'unknown', color: 'var(--color-semantic-warning, #B8860B)' },
]

export function JudgmentRadio({
  rowId,
  currentJudgment,
  onJudge,
  disabled = false,
}: JudgmentRadioProps): JSX.Element {
  const handleSelect = useCallback(
    (judgment: ComparisonAnswer) => {
      if (!disabled) {
        onJudge(rowId, judgment)
      }
    },
    [rowId, onJudge, disabled],
  )

  return (
    <div className="judgment-radio" role="radiogroup" aria-label="判定">
      {JUDGMENT_OPTIONS.map(({ value, color }) => {
        const isSelected = currentJudgment === value
        const label = uiText.judgment[value]

        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={label}
            className={`judgment-radio__chip ${isSelected ? 'judgment-radio__chip--selected' : ''}`}
            style={isSelected ? { backgroundColor: color, color: '#fff' } : undefined}
            onClick={() => handleSelect(value)}
            disabled={disabled}
          >
            {label.charAt(0)}
          </button>
        )
      })}
    </div>
  )
}
