import { create } from 'zustand'
import { devtools, subscribeWithSelector } from 'zustand/middleware'
import type { SearchState, SearchForm, SortOrder } from '@common/types/search'

/** searchStore アクション型 */
export interface SearchActions {
  setSearchForm: (form: Partial<SearchForm>) => void
  clearResults: () => void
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

export const useSearchStore = create<SearchState & SearchActions>()(
  devtools(
    subscribeWithSelector((set) => ({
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
    })),
    { name: 'searchStore' },
  ),
)
