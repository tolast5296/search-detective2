import { describe, it, expect, beforeEach } from 'vitest'
import { useSearchStore } from './searchStore'
import type { SearchForm } from '@common/types/search'
import { createTrademarkRecord, createEp1Records } from './searchStore.fixtures'

describe('searchStore — submitSearch・履歴アクション', () => {
  beforeEach(() => {
    useSearchStore.setState(useSearchStore.getInitialState(), true)
  })

  describe('submitSearch', () => {
    beforeEach(() => {
      useSearchStore.getState().setRecords(createEp1Records())
    })

    it('バリデーションエラー時に results が空のままである', () => {
      useSearchStore.getState().submitSearch()

      const state = useSearchStore.getState()
      expect(state.results).toEqual([])
      expect(state.validationErrors.length).toBeGreaterThan(0)
      expect(state.validationErrors[0].message).toContain('少なくとも1フィールド')
    })

    it('日付範囲エラー時に results が空のままである', () => {
      useSearchStore.getState().setSearchForm({
        keyword: 'つくも',
        dateRange: { from: '2025-01-01', to: '2020-01-01' },
      })
      useSearchStore.getState().submitSearch()

      const state = useSearchStore.getState()
      expect(state.results).toEqual([])
      expect(state.validationErrors.length).toBeGreaterThan(0)
    })

    it('正常系で results と totalHits が更新される', () => {
      useSearchStore.getState().setSearchForm({ keyword: 'つくも' })
      useSearchStore.getState().submitSearch()

      const state = useSearchStore.getState()
      expect(state.validationErrors).toEqual([])
      expect(state.results.length).toBe(4)
      expect(state.totalHits).toBe(4)
      expect(state.currentPage).toBe(1)
    })

    it('出願人「山瀬」で1件ヒットする', () => {
      useSearchStore.getState().setSearchForm({ applicant: '山瀬' })
      useSearchStore.getState().submitSearch()

      const state = useSearchStore.getState()
      expect(state.results).toHaveLength(1)
      expect(state.results[0].managementId).toBe('R-TM1-01')
    })

    it('検索実行後に選択レコードがリセットされる', () => {
      useSearchStore.setState({
        selectedRecordId: 'R-TM1-01',
        selectedRecord: createTrademarkRecord(),
      })

      useSearchStore.getState().setSearchForm({ keyword: 'つくも' })
      useSearchStore.getState().submitSearch()

      expect(useSearchStore.getState().selectedRecordId).toBeNull()
      expect(useSearchStore.getState().selectedRecord).toBeNull()
    })

    it('検索実行後に履歴が追加される', () => {
      useSearchStore.getState().setSearchForm({ keyword: 'つくも' })
      useSearchStore.getState().submitSearch()

      const { searchHistory } = useSearchStore.getState()
      expect(searchHistory).toHaveLength(1)
      expect(searchHistory[0].conditions.keyword).toBe('つくも')
      expect(searchHistory[0].hitCount).toBe(4)
    })

    it('バリデーション成功後に validationErrors がクリアされる', () => {
      useSearchStore.getState().submitSearch()
      expect(useSearchStore.getState().validationErrors.length).toBeGreaterThan(0)

      useSearchStore.getState().setSearchForm({ keyword: 'つくも' })
      useSearchStore.getState().submitSearch()
      expect(useSearchStore.getState().validationErrors).toEqual([])
    })
  })

  describe('addSearchHistory', () => {
    const baseForm: SearchForm = {
      recordType: 'all',
      applicant: '',
      keyword: 'つくも',
      classificationCode: '',
      dateRange: { from: null, to: null },
      status: 'all',
    }

    it('検索履歴の50件上限と古いものからの削除', () => {
      for (let i = 0; i < 55; i++) {
        useSearchStore.getState().addSearchHistory({ ...baseForm, keyword: `keyword${i}` }, i)
      }

      const { searchHistory } = useSearchStore.getState()
      expect(searchHistory).toHaveLength(50)
      expect(searchHistory[0].conditions.keyword).toBe('keyword54')
      expect(searchHistory[49].conditions.keyword).toBe('keyword5')
    })

    it('同一条件の連続実行がマージされる', () => {
      useSearchStore.getState().addSearchHistory(baseForm, 4)
      expect(useSearchStore.getState().searchHistory).toHaveLength(1)
      expect(useSearchStore.getState().searchHistory[0].hitCount).toBe(4)

      useSearchStore.getState().addSearchHistory(baseForm, 5)

      const { searchHistory } = useSearchStore.getState()
      expect(searchHistory).toHaveLength(1)
      expect(searchHistory[0].hitCount).toBe(5)
      expect(searchHistory[0].id).toBeTruthy()
    })

    it('異なる条件の場合は新規追加される', () => {
      useSearchStore.getState().addSearchHistory(baseForm, 4)
      useSearchStore.getState().addSearchHistory({ ...baseForm, keyword: '別のキーワード' }, 2)

      expect(useSearchStore.getState().searchHistory).toHaveLength(2)
    })

    it('conditions がディープコピーされる', () => {
      const form = { ...baseForm, dateRange: { from: '2020-01-01', to: null } }
      useSearchStore.getState().addSearchHistory(form, 1)

      form.dateRange.from = '2025-01-01'
      expect(useSearchStore.getState().searchHistory[0].conditions.dateRange.from).toBe(
        '2020-01-01',
      )
    })
  })

  describe('reexecuteHistory', () => {
    beforeEach(() => {
      useSearchStore.getState().setRecords(createEp1Records())
    })

    it('履歴の条件でフォームをセットし検索を再実行する', () => {
      useSearchStore.getState().setSearchForm({ applicant: '山瀬' })
      useSearchStore.getState().submitSearch()
      const historyId = useSearchStore.getState().searchHistory[0].id

      useSearchStore.getState().setSearchForm({
        applicant: '',
        keyword: '別のキーワード',
      })
      useSearchStore.getState().clearResults()

      useSearchStore.getState().reexecuteHistory(historyId)

      const state = useSearchStore.getState()
      expect(state.searchForm.applicant).toBe('山瀬')
      expect(state.results).toHaveLength(1)
      expect(state.results[0].managementId).toBe('R-TM1-01')
    })

    it('存在しない履歴IDの場合は何もしない', () => {
      useSearchStore.getState().setSearchForm({ keyword: 'つくも' })
      useSearchStore.getState().submitSearch()

      const stateBefore = useSearchStore.getState()
      useSearchStore.getState().reexecuteHistory('nonexistent-id')
      const stateAfter = useSearchStore.getState()

      expect(stateAfter.searchForm.keyword).toBe(stateBefore.searchForm.keyword)
    })
  })

  describe('editFormFromHistory', () => {
    it('履歴の条件をフォームにセットするが検索は実行しない', () => {
      const form: SearchForm = {
        recordType: 'trademark',
        applicant: '山瀬',
        keyword: '',
        classificationCode: '',
        dateRange: { from: null, to: null },
        status: 'all',
      }

      useSearchStore.getState().addSearchHistory(form, 1)
      const historyId = useSearchStore.getState().searchHistory[0].id

      useSearchStore.setState({ searchForm: useSearchStore.getInitialState().searchForm })

      useSearchStore.getState().editFormFromHistory(historyId)

      const state = useSearchStore.getState()
      expect(state.searchForm.applicant).toBe('山瀬')
      expect(state.searchForm.recordType).toBe('trademark')
      expect(state.results).toEqual([])
    })

    it('存在しない履歴IDの場合は何もしない', () => {
      const formBefore = { ...useSearchStore.getState().searchForm }
      useSearchStore.getState().editFormFromHistory('nonexistent-id')
      expect(useSearchStore.getState().searchForm).toEqual(formBefore)
    })
  })

  describe('clearSearchHistory', () => {
    it('全履歴を削除する', () => {
      const form: SearchForm = {
        recordType: 'all',
        applicant: '',
        keyword: 'test',
        classificationCode: '',
        dateRange: { from: null, to: null },
        status: 'all',
      }
      useSearchStore.getState().addSearchHistory(form, 1)
      useSearchStore.getState().addSearchHistory({ ...form, keyword: 'test2' }, 2)
      expect(useSearchStore.getState().searchHistory).toHaveLength(2)

      useSearchStore.getState().clearSearchHistory()
      expect(useSearchStore.getState().searchHistory).toEqual([])
    })
  })
})
