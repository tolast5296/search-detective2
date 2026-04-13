import type { HistoryItem, SearchForm } from '@common/types/search'
import { Button } from '@renderer/components/common/Button'
import uiText from '@renderer/data/search-ui-text.json'

const t = uiText.historyPanel
const formLabels = uiText.searchForm

interface HistoryPanelProps {
  isOpen: boolean
  onClose: () => void
  history: HistoryItem[]
  onReexecute: (historyId: string) => void
  onEditForm: (historyId: string) => void
  onClearAll: () => void
}

function formatConditions(conditions: SearchForm): string {
  const parts: string[] = []
  if (conditions.recordType !== 'all') {
    parts.push(formLabels.recordTypes[conditions.recordType])
  }
  if (conditions.applicant) parts.push(`${formLabels.applicantLabel}: ${conditions.applicant}`)
  if (conditions.keyword) parts.push(`${formLabels.keywordLabel}: ${conditions.keyword}`)
  if (conditions.classificationCode) {
    parts.push(`${formLabels.classificationCodeLabel}: ${conditions.classificationCode}`)
  }
  if (conditions.dateRange.from || conditions.dateRange.to) {
    parts.push(
      `${conditions.dateRange.from ?? ''} ${formLabels.dateRangeSeparator} ${conditions.dateRange.to ?? ''}`,
    )
  }
  if (conditions.status !== 'all') {
    parts.push(formLabels.statusOptions[conditions.status])
  }
  return parts.join(' / ')
}

function formatDateTime(isoString: string): string {
  const d = new Date(isoString)
  const pad = (n: number): string => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function HistoryPanel({
  isOpen,
  onClose,
  history,
  onReexecute,
  onEditForm,
  onClearAll,
}: HistoryPanelProps): JSX.Element {
  if (!isOpen) return <></>

  return (
    <div className="history-panel" role="dialog" aria-label={t.title}>
      <div className="history-panel__header">
        <h3 className="history-panel__title">{t.title}</h3>
        <Button variant="ghost" onClick={onClose} aria-label={t.closeButton}>
          &times;
        </Button>
      </div>
      <div className="history-panel__body">
        {history.length === 0 ? (
          <p className="history-panel__empty">{t.emptyMessage}</p>
        ) : (
          <ul className="history-panel__list">
            {history.map((item) => (
              <li key={item.id} className="history-panel__item">
                <div className="history-panel__item-meta">
                  <time className="history-panel__time">{formatDateTime(item.executedAt)}</time>
                  <span className="history-panel__hit-count">
                    {item.hitCount}
                    {t.hitCountUnit}
                  </span>
                </div>
                <div className="history-panel__conditions">{formatConditions(item.conditions)}</div>
                <div className="history-panel__actions">
                  <Button variant="secondary" onClick={() => onReexecute(item.id)}>
                    {t.reexecuteButton}
                  </Button>
                  <Button variant="ghost" onClick={() => onEditForm(item.id)}>
                    {t.editFormButton}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="history-panel__footer">
        <Button variant="secondary" onClick={onClearAll} disabled={history.length === 0}>
          {t.clearAllButton}
        </Button>
      </div>
    </div>
  )
}
