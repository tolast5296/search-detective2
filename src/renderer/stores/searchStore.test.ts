import { describe, it, expect, beforeEach } from 'vitest'
import { useSearchStore } from './searchStore'

describe('searchStore', () => {
  beforeEach(() => {
    useSearchStore.setState(useSearchStore.getInitialState(), true)
  })

  describe('初期状態', () => {
    it('searchForm がデフォルト値で初期化される', () => {
      const { searchForm } = useSearchStore.getState()
      expect(searchForm.recordType).toBe('all')
      expect(searchForm.applicant).toBe('')
      expect(searchForm.keyword).toBe('')
      expect(searchForm.classificationCode).toBe('')
      expect(searchForm.dateRange).toEqual({ from: null, to: null })
      expect(searchForm.status).toBe('all')
    })

    it('検索結果が空で初期化される', () => {
      const state = useSearchStore.getState()
      expect(state.results).toEqual([])
      expect(state.sortOrder).toBe('filingDate')
      expect(state.currentPage).toBe(1)
      expect(state.totalPages).toBe(0)
      expect(state.totalHits).toBe(0)
    })

    it('選択レコードが null で初期化される', () => {
      const state = useSearchStore.getState()
      expect(state.selectedRecordId).toBeNull()
      expect(state.selectedRecord).toBeNull()
      expect(state.activeTab).toBe('bibliography')
    })

    it('検索履歴が空で初期化される', () => {
      const state = useSearchStore.getState()
      expect(state.searchHistory).toEqual([])
      expect(state.isHistoryPanelOpen).toBe(false)
    })

    it('validationErrors が空配列で初期化される', () => {
      expect(useSearchStore.getState().validationErrors).toEqual([])
    })
  })

  describe('setSearchForm', () => {
    it('検索フォームの一部フィールドを更新できる', () => {
      useSearchStore.getState().setSearchForm({ keyword: '特許' })

      const { searchForm } = useSearchStore.getState()
      expect(searchForm.keyword).toBe('特許')
      // 他のフィールドはそのまま
      expect(searchForm.recordType).toBe('all')
      expect(searchForm.applicant).toBe('')
    })

    it('複数フィールドを同時に更新できる', () => {
      useSearchStore.getState().setSearchForm({
        recordType: 'patent',
        applicant: '九十九屋',
        status: 'registered',
      })

      const { searchForm } = useSearchStore.getState()
      expect(searchForm.recordType).toBe('patent')
      expect(searchForm.applicant).toBe('九十九屋')
      expect(searchForm.status).toBe('registered')
    })

    it('dateRange を更新できる', () => {
      useSearchStore.getState().setSearchForm({
        dateRange: { from: '2020-01-01', to: '2025-12-31' },
      })

      expect(useSearchStore.getState().searchForm.dateRange).toEqual({
        from: '2020-01-01',
        to: '2025-12-31',
      })
    })
  })

  describe('clearResults', () => {
    it('検索結果をクリアし、ページ情報をリセットする', () => {
      // 事前に結果を設定
      useSearchStore.setState({
        results: [
          {
            managementId: 'T-01-001',
            displayId: '商願2019-100001',
            type: 'trademark',
            title: '九十九屋',
            applicant: '九十九堂',
            filingDate: '2019-03-15',
            status: '登録',
          },
        ],
        currentPage: 3,
        totalPages: 5,
        totalHits: 50,
        selectedRecordId: 'T-01-001',
        selectedRecord: null,
      })

      useSearchStore.getState().clearResults()

      const state = useSearchStore.getState()
      expect(state.results).toEqual([])
      expect(state.currentPage).toBe(1)
      expect(state.totalPages).toBe(0)
      expect(state.totalHits).toBe(0)
      expect(state.selectedRecordId).toBeNull()
      expect(state.selectedRecord).toBeNull()
    })

    it('検索フォームの値は保持される', () => {
      useSearchStore.getState().setSearchForm({ keyword: '商標' })
      useSearchStore.getState().clearResults()

      expect(useSearchStore.getState().searchForm.keyword).toBe('商標')
    })
  })

  describe('getState / setState によるシリアライズ互換性', () => {
    it('setState() で状態を丸ごと復元できる', () => {
      const savedState = {
        searchForm: {
          recordType: 'patent' as const,
          applicant: 'テスト',
          keyword: '発明',
          classificationCode: 'H01L',
          dateRange: { from: '2020-01-01', to: null },
          status: 'examining' as const,
        },
        sortOrder: 'registrationDate' as const,
        currentPage: 2,
      }

      useSearchStore.setState(savedState)

      const state = useSearchStore.getState()
      expect(state.searchForm.applicant).toBe('テスト')
      expect(state.sortOrder).toBe('registrationDate')
      expect(state.currentPage).toBe(2)
    })
  })
})
