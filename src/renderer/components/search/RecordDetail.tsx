import type { DetailRecord } from '@common/types/search'
import { Badge } from '@renderer/components/common/Badge'
import { TabBar } from '@renderer/components/search/TabBar'
import {
  TrademarkBibliography,
  TrademarkGoods,
  ProsecutionHistory,
} from '@renderer/components/search/TrademarkDetail'
import uiText from '@renderer/data/search-ui-text.json'

const t = uiText.recordDetail
const badgeLabels = uiText.badge

interface RecordDetailProps {
  record: DetailRecord
  activeTab: string
  onTabChange: (tabId: string) => void
  onPin: (field: string, value: string) => void
}

function getTabsForType(record: DetailRecord) {
  const tabDefs = t.tabs[record.type]
  return Object.entries(tabDefs).map(([id, label]) => ({ id, label }))
}

function shouldShowProsecutionHistory(record: DetailRecord): boolean {
  if (record.type === 'trademark') return !!record.prosecutionHistory
  if (record.type === 'patent') return !!record.prosecutionHistory
  return true
}

function StubContent(): JSX.Element {
  return (
    <div className="record-detail__content" role="tabpanel">
      <p className="record-detail__stub">{t.stubContent}</p>
    </div>
  )
}

function renderTabContent(
  record: DetailRecord,
  activeTab: string,
  onPin: (f: string, v: string) => void,
): JSX.Element {
  if (record.type === 'trademark') {
    switch (activeTab) {
      case 'bibliography':
        return <TrademarkBibliography record={record} onPin={onPin} />
      case 'designatedGoods':
        return <TrademarkGoods record={record} onPin={onPin} />
      case 'prosecutionHistory':
        return <ProsecutionHistory record={record} />
      default:
        return <TrademarkBibliography record={record} onPin={onPin} />
    }
  }

  return <StubContent />
}

export function RecordDetail({
  record,
  activeTab,
  onTabChange,
  onPin,
}: RecordDetailProps): JSX.Element {
  const allTabs = getTabsForType(record)
  const tabs =
    record.type === 'trademark' && !shouldShowProsecutionHistory(record)
      ? allTabs.filter((tab) => tab.id !== 'prosecutionHistory')
      : allTabs

  return (
    <div className="record-detail">
      <div className="record-detail__header">
        <Badge variant={record.type} text={badgeLabels[record.type]} />
        <span className="record-detail__display-id">{record.displayId}</span>
        <h3 className="record-detail__title">{record.title}</h3>
        <span className="record-detail__applicant">{record.applicant}</span>
        {record.filingDate && <span className="record-detail__meta">{record.filingDate}</span>}
        {record.registrationDate && (
          <span className="record-detail__meta">{record.registrationDate}</span>
        )}
        <span className="record-detail__status">{record.status}</span>
      </div>
      <TabBar tabs={tabs} activeTab={activeTab} onTabChange={onTabChange} />
      {renderTabContent(record, activeTab, onPin)}
    </div>
  )
}
