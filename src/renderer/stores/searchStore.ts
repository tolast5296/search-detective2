import { create } from 'zustand'
import { devtools, subscribeWithSelector } from 'zustand/middleware'
import type {
  SearchState,
  SearchForm,
  SortOrder,
  HistoryItem,
  DetailRecord,
} from '@common/types/search'
import type { BaseRecord } from '@common/types/records'
import { filterRecords, sortResults } from '@renderer/logic/searchFilter'
import { validateSearchForm, isSearchFormEqual } from '@renderer/logic/searchValidation'

/** searchStore アクション型 */
export interface SearchActions {
  setSearchForm: (form: Partial<SearchForm>) => void
  clearResults: () => void
  setRecords: (records: BaseRecord[]) => void
  submitSearch: () => void
  selectRecord: (managementId: string) => void
  setActiveTab: (tab: string) => void
  setSortOrder: (order: SortOrder) => void
  addSearchHistory: (form: SearchForm, hitCount: number) => void
  reexecuteHistory: (historyId: string) => void
  editFormFromHistory: (historyId: string) => void
  clearSearchHistory: () => void
  toggleHistoryPanel: () => void
}

const initialSearchForm: SearchForm = {
  recordType: 'all',
  applicant: '',
  keyword: '',
  classificationCode: '',
  dateRange: { from: null, to: null },
  status: 'all',
}

export const initialSearchState: SearchState = {
  searchForm: initialSearchForm,
  validationErrors: [],
  allRecords: [],
  results: [],
  sortOrder: 'filingDate' as SortOrder,
  currentPage: 1,
  totalPages: 0,
  totalHits: 0,
  selectedRecordId: null,
  selectedRecord: null,
  activeTab: 'bibliography',
  searchHistory: [],
  isHistoryPanelOpen: false,
}

const MAX_HISTORY_ITEMS = 50

/** 履歴アイテムの conditions をディープコピーする */
function copySearchForm(form: SearchForm): SearchForm {
  return { ...form, dateRange: { ...form.dateRange } }
}

export const useSearchStore = create<SearchState & SearchActions>()(
  devtools(
    subscribeWithSelector((set, get) => ({
      ...initialSearchState,

      setSearchForm: (form: Partial<SearchForm>) =>
        set(
          (state) => ({
            searchForm: { ...state.searchForm, ...form },
          }),
          false,
          'setSearchForm',
        ),

      clearResults: () =>
        set(
          {
            results: [],
            currentPage: 1,
            totalPages: 0,
            totalHits: 0,
            selectedRecordId: null,
            selectedRecord: null,
          },
          false,
          'clearResults',
        ),

      setRecords: (records: BaseRecord[]) => set({ allRecords: records }, false, 'setRecords'),

      submitSearch: () => {
        const { searchForm, allRecords, sortOrder } = get()
        const errors = validateSearchForm(searchForm)

        if (errors.length > 0) {
          set({ validationErrors: errors }, false, 'submitSearch/validationError')
          return
        }

        const filtered = filterRecords(allRecords, searchForm)
        const sorted = sortResults(filtered, sortOrder)

        set(
          {
            validationErrors: [],
            results: sorted,
            totalHits: sorted.length,
            currentPage: 1,
            totalPages: Math.max(1, Math.ceil(sorted.length / 50)),
            selectedRecordId: null,
            selectedRecord: null,
          },
          false,
          'submitSearch',
        )

        get().addSearchHistory(searchForm, sorted.length)
      },

      selectRecord: (managementId: string) => {
        const { allRecords } = get()
        const record = allRecords.find((r) => r.managementId === managementId)

        if (!record) {
          set(
            { selectedRecordId: null, selectedRecord: null, activeTab: 'bibliography' },
            false,
            'selectRecord/notFound',
          )
          return
        }

        set(
          {
            selectedRecordId: managementId,
            selectedRecord: record as DetailRecord,
            activeTab: 'bibliography',
          },
          false,
          'selectRecord',
        )
      },

      setActiveTab: (tab: string) => set({ activeTab: tab }, false, 'setActiveTab'),

      setSortOrder: (order: SortOrder) => {
        const { results } = get()
        const sorted = sortResults(results, order)
        set({ sortOrder: order, results: sorted }, false, 'setSortOrder')
      },

      addSearchHistory: (form: SearchForm, hitCount: number) => {
        const { searchHistory } = get()
        const now = new Date().toISOString()

        // 直前の履歴と同一条件なら executedAt のみ更新
        if (searchHistory.length > 0 && isSearchFormEqual(searchHistory[0].conditions, form)) {
          const updated = [...searchHistory]
          updated[0] = { ...updated[0], executedAt: now, hitCount }
          set({ searchHistory: updated }, false, 'addSearchHistory/merge')
          return
        }

        const newItem: HistoryItem = {
          id: crypto.randomUUID(),
          executedAt: now,
          conditions: copySearchForm(form),
          hitCount,
        }

        const updated = [newItem, ...searchHistory].slice(0, MAX_HISTORY_ITEMS)
        set({ searchHistory: updated }, false, 'addSearchHistory')
      },

      reexecuteHistory: (historyId: string) => {
        const item = get().searchHistory.find((h) => h.id === historyId)
        if (!item) return
        set({ searchForm: copySearchForm(item.conditions) }, false, 'reexecuteHistory/setForm')
        get().submitSearch()
      },

      editFormFromHistory: (historyId: string) => {
        const item = get().searchHistory.find((h) => h.id === historyId)
        if (!item) return
        set({ searchForm: copySearchForm(item.conditions) }, false, 'editFormFromHistory')
      },

      clearSearchHistory: () => set({ searchHistory: [] }, false, 'clearSearchHistory'),

      toggleHistoryPanel: () =>
        set(
          (state) => ({ isHistoryPanelOpen: !state.isHistoryPanelOpen }),
          false,
          'toggleHistoryPanel',
        ),
    })),
    { name: 'searchStore' },
  ),
)
