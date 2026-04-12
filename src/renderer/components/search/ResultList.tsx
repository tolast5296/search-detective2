import type { ResultItem, SortOrder } from '@common/types/search'
import { Select } from '@renderer/components/common/Select'
import { ResultRow } from '@renderer/components/search/ResultRow'
import uiText from '@renderer/data/search-ui-text.json'

const t = uiText.resultList

const SORT_OPTIONS = Object.entries(t.sortOptions).map(([value, label]) => ({
  value,
  label,
}))

interface ResultListProps {
  results: ResultItem[]
  selectedId: string | null
  onSelect: (managementId: string) => void
  sortOrder: SortOrder
  onSortChange: (order: SortOrder) => void
  isLoading: boolean
  isEmpty: boolean
}

function SkeletonRow(): JSX.Element {
  return (
    <div className="result-row result-row--skeleton" aria-hidden="true">
      <div className="result-row__line1">
        <span className="skeleton-block skeleton-badge" />
        <span className="skeleton-block skeleton-id" />
      </div>
      <div className="result-row__line2">
        <span className="skeleton-block skeleton-title" />
      </div>
      <div className="result-row__line3">
        <span className="skeleton-block skeleton-meta" />
      </div>
    </div>
  )
}

export function ResultList({
  results,
  selectedId,
  onSelect,
  sortOrder,
  onSortChange,
  isLoading,
  isEmpty,
}: ResultListProps): JSX.Element {
  if (isLoading) {
    return (
      <div className="result-list">
        <SkeletonRow />
        <SkeletonRow />
        <SkeletonRow />
      </div>
    )
  }

  if (isEmpty) {
    return (
      <div className="result-list result-list--empty">
        <p className="result-list__empty-message">{t.emptyMessage}</p>
        <p className="result-list__empty-suggestion">{t.emptySuggestion}</p>
      </div>
    )
  }

  return (
    <div className="result-list">
      <div className="result-list__header">
        <span className="result-list__hit-count">
          {t.hitCountLabel}: {results.length}
          {t.hitCountUnit}
        </span>
        <Select
          value={sortOrder}
          onChange={(v) => onSortChange(v as SortOrder)}
          options={SORT_OPTIONS}
          aria-label={t.sortLabel}
        />
      </div>
      <div className="result-list__body">
        {results.map((record) => (
          <ResultRow
            key={record.managementId}
            record={record}
            isSelected={record.managementId === selectedId}
            onClick={onSelect}
          />
        ))}
      </div>
    </div>
  )
}
