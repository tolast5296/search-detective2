import type { DetailRecord } from '@common/types/search'
import type { TrademarkRecord } from '@common/types/records'
import { Button } from '@renderer/components/common/Button'
import uiText from '@renderer/data/search-ui-text.json'

const t = uiText.recordDetail

function PinButton({
  field,
  value,
  onPin,
}: {
  field: string
  value: string
  onPin: (f: string, v: string) => void
}): JSX.Element {
  return (
    <Button
      variant="ghost"
      onClick={() => onPin(field, value)}
      aria-label={`${t.pinButton}: ${field}`}
    >
      &#128204;
    </Button>
  )
}

function FieldRow({
  label,
  value,
  field,
  onPin,
}: {
  label: string
  value: string
  field: string
  onPin: (f: string, v: string) => void
}): JSX.Element {
  return (
    <div className="record-detail__field">
      <span className="record-detail__field-label">{label}</span>
      <span className="record-detail__field-value">{value}</span>
      <PinButton field={field} value={value} onPin={onPin} />
    </div>
  )
}

export function TrademarkBibliography({
  record,
  onPin,
}: {
  record: TrademarkRecord
  onPin: (f: string, v: string) => void
}): JSX.Element {
  return (
    <div className="record-detail__content" role="tabpanel">
      <FieldRow label={t.fields.markText} value={record.markText} field="markText" onPin={onPin} />
      <FieldRow
        label={t.fields.displayId}
        value={record.displayId}
        field="displayId"
        onPin={onPin}
      />
      <FieldRow
        label={t.fields.applicant}
        value={record.applicant}
        field="applicant"
        onPin={onPin}
      />
      <FieldRow
        label={t.fields.filingDate}
        value={record.filingDate}
        field="filingDate"
        onPin={onPin}
      />
      {record.registrationDate && (
        <FieldRow
          label={t.fields.registrationDate}
          value={record.registrationDate}
          field="registrationDate"
          onPin={onPin}
        />
      )}
      <FieldRow label={t.fields.status} value={record.status} field="status" onPin={onPin} />
      {record.renewalStatus && (
        <FieldRow
          label={t.fields.renewalStatus}
          value={record.renewalStatus}
          field="renewalStatus"
          onPin={onPin}
        />
      )}
    </div>
  )
}

export function TrademarkGoods({
  record,
  onPin,
}: {
  record: TrademarkRecord
  onPin: (f: string, v: string) => void
}): JSX.Element {
  return (
    <div className="record-detail__content" role="tabpanel">
      <div className="record-detail__classification">
        <span className="record-detail__field-label">{t.fields.niceClassification}</span>
        <div className="record-detail__badges">
          {record.niceClassification.map((cls) => (
            <span key={cls} className="record-detail__class-badge">
              {cls}
            </span>
          ))}
        </div>
        <PinButton
          field="niceClassification"
          value={record.niceClassification.join(', ')}
          onPin={onPin}
        />
      </div>
      <FieldRow
        label={t.fields.designatedGoods}
        value={record.designatedGoods}
        field="designatedGoods"
        onPin={onPin}
      />
    </div>
  )
}

export function ProsecutionHistory({ record }: { record: DetailRecord }): JSX.Element {
  if (record.type === 'trademark' && record.prosecutionHistory) {
    return (
      <div className="record-detail__content" role="tabpanel">
        <table className="record-detail__history-table">
          <thead>
            <tr>
              <th>日付</th>
              <th>種別</th>
              <th>詳細</th>
            </tr>
          </thead>
          <tbody>
            {record.prosecutionHistory.events.map((event, i) => (
              <tr key={i}>
                <td>{event.date}</td>
                <td>{event.type}</td>
                <td>{event.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }
  return (
    <div className="record-detail__content" role="tabpanel">
      <p className="record-detail__stub">{t.stubContent}</p>
    </div>
  )
}
