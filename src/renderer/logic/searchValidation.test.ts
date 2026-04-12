import { describe, it, expect } from 'vitest'
import { validateSearchForm } from './searchValidation'
import type { SearchForm } from '@common/types/search'

function makeForm(overrides: Partial<SearchForm> = {}): SearchForm {
  return {
    recordType: 'all',
    applicant: '',
    keyword: '',
    classificationCode: '',
    dateRange: { from: null, to: null },
    status: 'all',
    ...overrides,
  }
}

describe('validateSearchForm', () => {
  it('日付範囲で開始日 > 終了日 → エラーを返す', () => {
    const errors = validateSearchForm(
      makeForm({ dateRange: { from: '2024-06-01', to: '2024-01-01' } }),
    )
    expect(errors).toContainEqual(expect.objectContaining({ field: 'dateRange.from' }))
  })

  it('全フィールド空欄 → エラーを返す', () => {
    const errors = validateSearchForm(makeForm())
    expect(errors).toContainEqual(
      expect.objectContaining({ message: '少なくとも1フィールドを入力してください' }),
    )
  })

  it('キーワードのみ入力 → エラーなし', () => {
    const errors = validateSearchForm(makeForm({ keyword: 'つくも' }))
    expect(errors).toEqual([])
  })

  it('出願人のみ入力 → エラーなし', () => {
    const errors = validateSearchForm(makeForm({ applicant: '山瀬' }))
    expect(errors).toEqual([])
  })

  it('日付範囲のみ入力（開始日のみ） → エラーなし', () => {
    const errors = validateSearchForm(makeForm({ dateRange: { from: '2024-01-01', to: null } }))
    expect(errors).toEqual([])
  })

  it('日付範囲のみ入力（終了日のみ） → エラーなし', () => {
    const errors = validateSearchForm(makeForm({ dateRange: { from: null, to: '2024-12-31' } }))
    expect(errors).toEqual([])
  })

  it('状態フィルタのみ入力 → エラーなし', () => {
    const errors = validateSearchForm(makeForm({ status: 'registered' }))
    expect(errors).toEqual([])
  })

  it('正しい日付範囲（開始日 < 終了日） → エラーなし', () => {
    const errors = validateSearchForm(
      makeForm({
        keyword: 'test',
        dateRange: { from: '2024-01-01', to: '2024-12-31' },
      }),
    )
    expect(errors).toEqual([])
  })

  it('日付逆転は日付入力ありとみなされるため、エラーは日付逆転の1つのみ', () => {
    const errors = validateSearchForm(
      makeForm({ dateRange: { from: '2024-12-01', to: '2024-01-01' } }),
    )
    expect(errors).toHaveLength(1)
    expect(errors[0].field).toBe('dateRange.from')
  })
})
