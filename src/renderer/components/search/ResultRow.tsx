import type { ResultItem } from '@common/types/search'
import { Badge } from '@renderer/components/common/Badge'
import uiText from '@renderer/data/search-ui-text.json'

interface ResultRowProps {
  record: ResultItem
  isSelected: boolean
  onClick: (managementId: string) => void
  hasPinnedFields?: boolean
}

const badgeLabels = uiText.badge

export function ResultRow({
  record,
  isSelected,
  onClick,
  hasPinnedFields,
}: ResultRowProps): JSX.Element {
  return (
    <div
      className={`result-row${isSelected ? ' result-row--selected' : ''}`}
      onClick={() => onClick(record.managementId)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onClick(record.managementId)
        }
      }}
      role="button"
      tabIndex={0}
      aria-selected={isSelected}
    >
      <div className="result-row__line1">
        <Badge variant={record.type} text={badgeLabels[record.type]} />
        <span className="result-row__display-id">{record.displayId}</span>
        {hasPinnedFields && <span className="result-row__pinned">&#128204;</span>}
      </div>
      <div className="result-row__line2">{record.title}</div>
      <div className="result-row__line3">
        {record.applicant} / {record.filingDate} / {record.status}
      </div>
    </div>
  )
}
