import { Button } from '@renderer/components/common/Button'
import uiText from '@renderer/data/cross-reference-ui-text.json'

interface ResultSummaryDialogProps {
  summary: string
  resultCardTexts: string[]
  onAddToBoard: () => void
  onClose: () => void
}

export function ResultSummaryDialog({
  summary,
  resultCardTexts,
  onAddToBoard,
  onClose,
}: ResultSummaryDialogProps): JSX.Element {
  return (
    <div className="result-dialog__backdrop" onClick={onClose}>
      <div
        className="result-dialog"
        role="dialog"
        aria-label={uiText.resultDialog.title}
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="result-dialog__title">{uiText.resultDialog.title}</h2>

        <div className="result-dialog__summary">{summary}</div>

        {resultCardTexts.length > 0 && (
          <ul className="result-dialog__cards">
            {resultCardTexts.map((text, i) => (
              <li key={i} className="result-dialog__card-item">
                {text}
              </li>
            ))}
          </ul>
        )}

        <div className="result-dialog__actions">
          <Button variant="primary" onClick={onAddToBoard}>
            {uiText.resultDialog.addToBoard}
          </Button>
          <Button variant="secondary" onClick={onClose}>
            {uiText.resultDialog.close}
          </Button>
        </div>
      </div>
    </div>
  )
}
