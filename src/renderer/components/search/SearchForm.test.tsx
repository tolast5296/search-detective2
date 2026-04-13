import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { SearchForm } from './SearchForm'
import type { SearchForm as SearchFormData, ValidationError } from '@common/types/search'

const defaultForm: SearchFormData = {
  recordType: 'all',
  applicant: '',
  keyword: '',
  classificationCode: '',
  dateRange: { from: null, to: null },
  status: 'all',
}

function renderForm(overrides: Partial<Parameters<typeof SearchForm>[0]> = {}) {
  const props = {
    form: defaultForm,
    onChange: vi.fn(),
    onSubmit: vi.fn(),
    onClear: vi.fn(),
    validationErrors: [] as ValidationError[],
    ...overrides,
  }
  const result = render(<SearchForm {...props} />)
  return { ...result, ...props }
}

describe('SearchForm', () => {
  describe('フィールド表示', () => {
    it('種別切替の4つのラジオボタンが表示される', () => {
      renderForm()
      expect(screen.getByLabelText('全種別')).toBeInTheDocument()
      expect(screen.getByLabelText('特許・実用新案')).toBeInTheDocument()
      expect(screen.getByLabelText('商標')).toBeInTheDocument()
      expect(screen.getByLabelText('意匠')).toBeInTheDocument()
    })

    it('デフォルトで「全種別」が選択されている', () => {
      renderForm()
      expect(screen.getByLabelText('全種別')).toBeChecked()
    })

    it('5フィールドが表示される', () => {
      renderForm()
      expect(screen.getByLabelText('出願人／権利者')).toBeInTheDocument()
      expect(screen.getByLabelText('キーワード')).toBeInTheDocument()
      expect(screen.getByLabelText('分類コード')).toBeInTheDocument()
      expect(screen.getByLabelText('開始日')).toBeInTheDocument()
      expect(screen.getByLabelText('終了日')).toBeInTheDocument()
      expect(screen.getByLabelText('状態')).toBeInTheDocument()
    })

    it('検索ボタンとクリアボタンが表示される', () => {
      renderForm()
      // 空欄時の検索ボタンは aria-label で accessible name が変わる
      expect(screen.getByRole('button', { name: /少なくとも/ })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'クリア' })).toBeInTheDocument()
    })
  })

  describe('フィールド入力とonSubmit', () => {
    it('各フィールド入力が正しくonChangeに反映される', () => {
      const { onChange } = renderForm()

      fireEvent.change(screen.getByLabelText('出願人／権利者'), {
        target: { value: '山瀬' },
      })
      expect(onChange).toHaveBeenCalledWith({ applicant: '山瀬' })

      fireEvent.change(screen.getByLabelText('キーワード'), {
        target: { value: 'つくも' },
      })
      expect(onChange).toHaveBeenCalledWith({ keyword: 'つくも' })

      fireEvent.change(screen.getByLabelText('分類コード'), {
        target: { value: 'G06Q' },
      })
      expect(onChange).toHaveBeenCalledWith({ classificationCode: 'G06Q' })
    })

    it('検索ボタン押下時にonSubmitコールバックが呼ばれる', () => {
      const filledForm: SearchFormData = { ...defaultForm, keyword: 'テスト' }
      const { onSubmit } = renderForm({ form: filledForm })

      fireEvent.click(screen.getByRole('button', { name: /検索/ }))
      expect(onSubmit).toHaveBeenCalledTimes(1)
    })

    it('Enterキーでも検索が実行される', () => {
      const filledForm: SearchFormData = { ...defaultForm, keyword: 'テスト' }
      const { onSubmit, container } = renderForm({ form: filledForm })

      const form = container.querySelector('form')!
      fireEvent.submit(form)
      expect(onSubmit).toHaveBeenCalledTimes(1)
    })
  })

  describe('クリアボタン', () => {
    it('クリアボタン押下でonClearが呼ばれる', () => {
      const { onClear } = renderForm()
      fireEvent.click(screen.getByRole('button', { name: 'クリア' }))
      expect(onClear).toHaveBeenCalledTimes(1)
    })
  })

  describe('バリデーション', () => {
    it('全フィールド空欄時に検索ボタンが非活性になる', () => {
      renderForm()
      expect(screen.getByRole('button', { name: /少なくとも/ })).toBeDisabled()
    })

    it('フィールドに値がある場合は検索ボタンが活性になる', () => {
      const filledForm: SearchFormData = { ...defaultForm, applicant: '山瀬' }
      renderForm({ form: filledForm })
      expect(screen.getByRole('button', { name: /検索/ })).not.toBeDisabled()
    })

    it('日付範囲で開始日 > 終了日の場合にエラーメッセージが表示される', () => {
      const form: SearchFormData = {
        ...defaultForm,
        dateRange: { from: '2025-12-31', to: '2020-01-01' },
      }
      renderForm({ form })
      expect(screen.getByRole('alert')).toHaveTextContent(
        '開始日は終了日より前の日付にしてください',
      )
    })

    it('日付範囲エラー時に検索ボタンが非活性になる', () => {
      const form: SearchFormData = {
        ...defaultForm,
        dateRange: { from: '2025-12-31', to: '2020-01-01' },
      }
      renderForm({ form })
      expect(screen.getByRole('button', { name: /検索/ })).toBeDisabled()
    })
  })

  describe('disabled prop', () => {
    it('disabled時に全フィールドの操作が無効化される', () => {
      const filledForm: SearchFormData = { ...defaultForm, keyword: 'テスト' }
      renderForm({ form: filledForm, disabled: true })

      expect(screen.getByLabelText('出願人／権利者')).toBeDisabled()
      expect(screen.getByLabelText('キーワード')).toBeDisabled()
      expect(screen.getByLabelText('分類コード')).toBeDisabled()
      expect(screen.getByLabelText('開始日')).toBeDisabled()
      expect(screen.getByLabelText('終了日')).toBeDisabled()
      expect(screen.getByLabelText('状態')).toBeDisabled()
      expect(screen.getByRole('button', { name: /検索/ })).toBeDisabled()
      expect(screen.getByRole('button', { name: 'クリア' })).toBeDisabled()
    })
  })

  describe('種別切替', () => {
    it('種別変更がonChangeに反映される', () => {
      const { onChange } = renderForm()
      fireEvent.click(screen.getByLabelText('商標'))
      expect(onChange).toHaveBeenCalledWith({ recordType: 'trademark' })
    })
  })

  describe('label関連付け', () => {
    it('全入力フィールドにlabelが関連付けられている', () => {
      renderForm()
      expect(screen.getByLabelText('出願人／権利者').tagName).toBe('INPUT')
      expect(screen.getByLabelText('キーワード').tagName).toBe('INPUT')
      expect(screen.getByLabelText('分類コード').tagName).toBe('INPUT')
      expect(screen.getByLabelText('開始日').tagName).toBe('INPUT')
      expect(screen.getByLabelText('終了日').tagName).toBe('INPUT')
      expect(screen.getByLabelText('状態').tagName).toBe('SELECT')
    })
  })
})
