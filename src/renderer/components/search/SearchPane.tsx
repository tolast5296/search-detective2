import { useEffect, useCallback } from 'react'
import { useSearchStore } from '@renderer/stores/searchStore'
import { useGameStore } from '@renderer/stores/gameStore'
import { SearchForm } from '@renderer/components/search/SearchForm'
import { ResultList } from '@renderer/components/search/ResultList'
import { RecordDetail } from '@renderer/components/search/RecordDetail'
import { HistoryPanel } from '@renderer/components/search/HistoryPanel'
import { Button } from '@renderer/components/common/Button'
import type { FactCard } from '@common/game-types'
import uiText from '@renderer/data/search-ui-text.json'

interface SearchPaneProps {
  visible: boolean
}

export function SearchPane({ visible }: SearchPaneProps): JSX.Element {
  const searchForm = useSearchStore((s) => s.searchForm)
  const validationErrors = useSearchStore((s) => s.validationErrors)
  const results = useSearchStore((s) => s.results)
  const totalHits = useSearchStore((s) => s.totalHits)
  const sortOrder = useSearchStore((s) => s.sortOrder)
  const selectedRecordId = useSearchStore((s) => s.selectedRecordId)
  const selectedRecord = useSearchStore((s) => s.selectedRecord)
  const activeTab = useSearchStore((s) => s.activeTab)
  const searchHistory = useSearchStore((s) => s.searchHistory)
  const isHistoryPanelOpen = useSearchStore((s) => s.isHistoryPanelOpen)

  const setSearchForm = useSearchStore((s) => s.setSearchForm)
  const submitSearch = useSearchStore((s) => s.submitSearch)
  const clearResults = useSearchStore((s) => s.clearResults)
  const selectRecord = useSearchStore((s) => s.selectRecord)
  const setActiveTab = useSearchStore((s) => s.setActiveTab)
  const setSortOrder = useSearchStore((s) => s.setSortOrder)
  const setRecords = useSearchStore((s) => s.setRecords)
  const reexecuteHistory = useSearchStore((s) => s.reexecuteHistory)
  const editFormFromHistory = useSearchStore((s) => s.editFormFromHistory)
  const clearSearchHistory = useSearchStore((s) => s.clearSearchHistory)
  const toggleHistoryPanel = useSearchStore((s) => s.toggleHistoryPanel)

  const currentEpisode = useGameStore((s) => s.phase.currentEpisode)

  // エピソード読み込み（data_flow.md §2 準拠）
  useEffect(() => {
    let cancelled = false

    async function loadEpisode(): Promise<void> {
      try {
        const result = await window.api.episodeLoad(currentEpisode)
        if (cancelled) return
        if (result.success) {
          setRecords(result.data.records)
        }
      } catch {
        // IPC未接続時（テスト環境等）は静かに失敗する
      }
    }

    loadEpisode()
    return () => {
      cancelled = true
    }
  }, [currentEpisode, setRecords])

  const addFactCard = useGameStore((s) => s.addFactCard)

  const handlePin = useCallback(
    (field: string, value: string) => {
      const { selectedRecord: record } = useSearchStore.getState()
      if (!record) return

      const factCard: FactCard = {
        id: crypto.randomUUID(),
        category: fieldToCategory(field),
        value,
        sourceRecordId: record.managementId,
        sourceField: field,
        position: { x: 0, y: 0 },
        isSelected: false,
      }

      addFactCard(factCard)
    },
    [addFactCard],
  )

  if (!visible) return <></>

  const hasResults = totalHits > 0

  return (
    <div className="search-pane">
      <SearchForm
        form={searchForm}
        onChange={setSearchForm}
        onSubmit={submitSearch}
        onClear={() => {
          setSearchForm({
            recordType: 'all',
            applicant: '',
            keyword: '',
            classificationCode: '',
            dateRange: { from: null, to: null },
            status: 'all',
          })
          clearResults()
        }}
        validationErrors={validationErrors}
      />
      <div className="search-pane__toolbar">
        <Button variant="ghost" onClick={toggleHistoryPanel}>
          {uiText.historyPanel.title}
        </Button>
      </div>
      <div className="search-pane__results-area">
        <ResultList
          results={results}
          selectedId={selectedRecordId}
          onSelect={selectRecord}
          sortOrder={sortOrder}
          onSortChange={setSortOrder}
          isLoading={false}
          isEmpty={!hasResults}
        />
        <div className="search-pane__detail">
          {selectedRecord ? (
            <RecordDetail
              record={selectedRecord}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              onPin={handlePin}
            />
          ) : (
            <p className="search-pane__empty-detail">{uiText.resultList.selectRecord}</p>
          )}
        </div>
      </div>
      <HistoryPanel
        isOpen={isHistoryPanelOpen}
        onClose={toggleHistoryPanel}
        history={searchHistory}
        onReexecute={reexecuteHistory}
        onEditForm={editFormFromHistory}
        onClearAll={clearSearchHistory}
      />
    </div>
  )
}

function fieldToCategory(field: string): FactCard['category'] {
  switch (field) {
    case 'filingDate':
    case 'registrationDate':
      return 'date'
    case 'applicant':
      return 'person'
    case 'niceClassification':
    case 'classificationCode':
    case 'ipcClassification':
    case 'designClassification':
      return 'classification'
    case 'claims':
      return 'claim'
    case 'status':
    case 'renewalStatus':
      return 'status'
    case 'designatedGoods':
    case 'markText':
      return 'quote'
    default:
      return 'quote'
  }
}
