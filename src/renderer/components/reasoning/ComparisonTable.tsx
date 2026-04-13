import { useState, useCallback } from 'react'
import type { ComparisonAnswer, CrossReferenceRow } from '@common/game-types'
import { JudgmentRadio } from '@renderer/components/reasoning/JudgmentRadio'
import { DiffHighlight } from '@renderer/components/reasoning/DiffHighlight'

interface ComparisonTableProps {
  leftLabel: string
  rightLabel: string
  rows: CrossReferenceRow[]
  judgments: Map<string, ComparisonAnswer>
  consecutiveErrors: Map<string, number>
  onJudge: (rowId: string, judgment: ComparisonAnswer) => void
  disabled?: boolean
}

function markToAnswer(mark: string | null): ComparisonAnswer | null {
  if (mark === '○') return 'match'
  if (mark === '×') return 'mismatch'
  if (mark === '△') return 'unknown'
  return null
}

export function ComparisonTable({
  leftLabel,
  rightLabel,
  rows,
  judgments,
  consecutiveErrors,
  onJudge,
  disabled = false,
}: ComparisonTableProps): JSX.Element {
  const [selectedRowId, setSelectedRowId] = useState<string | null>(null)

  const handleRowClick = useCallback((rowId: string) => {
    setSelectedRowId((prev) => (prev === rowId ? null : rowId))
  }, [])

  return (
    <div className="comparison-table" role="table" aria-label="テキスト対比テーブル">
      <div className="comparison-table__header" role="row">
        <div className="comparison-table__cell comparison-table__cell--left" role="columnheader">
          {leftLabel}
        </div>
        <div
          className="comparison-table__cell comparison-table__cell--judgment"
          role="columnheader"
        >
          判定
        </div>
        <div className="comparison-table__cell comparison-table__cell--right" role="columnheader">
          {rightLabel}
        </div>
      </div>

      {rows.map((row, index) => {
        const rowId = String(index)
        const isSelected = selectedRowId === rowId
        const judgment = judgments.get(rowId) ?? markToAnswer(row.judgment)
        const errors = consecutiveErrors.get(rowId) ?? 0
        const showDiff = errors >= 2

        return (
          <div
            key={rowId}
            className={`comparison-table__row ${isSelected ? 'comparison-table__row--selected' : ''} ${judgment == null ? 'comparison-table__row--unjudged' : ''}`}
            role="row"
            onClick={() => handleRowClick(rowId)}
            aria-label={`${row.fieldName}: ${row.leftValue} と ${row.rightValue}`}
          >
            <div className="comparison-table__cell comparison-table__cell--left" role="cell">
              <span className="comparison-table__field-label">{row.fieldName}</span>
              <span
                className={`comparison-table__value ${!isSelected ? 'comparison-table__value--truncated' : ''}`}
              >
                {row.leftValue}
              </span>
            </div>

            <div className="comparison-table__cell comparison-table__cell--judgment" role="cell">
              <JudgmentRadio
                rowId={rowId}
                currentJudgment={judgment}
                onJudge={onJudge}
                disabled={disabled}
              />
            </div>

            <div className="comparison-table__cell comparison-table__cell--right" role="cell">
              <span className="comparison-table__field-label">{row.fieldName}</span>
              <span
                className={`comparison-table__value ${!isSelected ? 'comparison-table__value--truncated' : ''}`}
              >
                <DiffHighlight textA={row.leftValue} textB={row.rightValue} showDiff={showDiff} />
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
