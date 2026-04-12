import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ResultList } from './ResultList'
import type { ResultItem, SortOrder } from '@common/types/search'

const sampleResults: ResultItem[] = [
  {
    managementId: 'R-TM1-01',
    displayId: '商願2024-048215',
    type: 'trademark',
    title: '九十九屋',
    applicant: '山瀬 彩（個人）',
    filingDate: '2024-04-15',
    status: '審査中',
  },
  {
    managementId: 'R-TM1-02',
    displayId: '登録第6890123号',
    type: 'trademark',
    title: '九十九里の風',
    applicant: '九十九里観光協会',
    filingDate: '2019-06-20',
    status: '登録',
  },
  {
    managementId: 'R-TM1-03',
    displayId: '登録第6345678号',
    type: 'trademark',
    title: 'つくも堂',
    applicant: '有限会社つくも堂',
    filingDate: '2017-11-08',
    status: '登録',
  },
]

const defaultProps = {
  results: sampleResults,
  selectedId: null,
  onSelect: vi.fn(),
  sortOrder: 'filingDate' as SortOrder,
  onSortChange: vi.fn(),
  isLoading: false,
  isEmpty: false,
}

describe('ResultList', () => {
  describe('結果0件', () => {
    it('空状態メッセージが表示される', () => {
      render(<ResultList {...defaultProps} results={[]} isEmpty={true} />)
      expect(screen.getByText('該当する記録はありません')).toBeInTheDocument()
      expect(screen.getByText('検索条件を変更してください')).toBeInTheDocument()
    })
  })

  describe('結果1件', () => {
    it('1件のResultRowが表示される', () => {
      render(<ResultList {...defaultProps} results={[sampleResults[0]]} />)
      expect(screen.getByText('九十九屋')).toBeInTheDocument()
      expect(screen.getByText(/1件/)).toBeInTheDocument()
    })
  })

  describe('結果複数件', () => {
    it('全件のResultRowが表示される', () => {
      render(<ResultList {...defaultProps} />)
      expect(screen.getByText('九十九屋')).toBeInTheDocument()
      expect(screen.getByText('九十九里の風')).toBeInTheDocument()
      expect(screen.getByText('つくも堂')).toBeInTheDocument()
      expect(screen.getByText(/3件/)).toBeInTheDocument()
    })

    it('ヒット件数が表示される', () => {
      render(<ResultList {...defaultProps} />)
      expect(screen.getByText(/ヒット件数/)).toBeInTheDocument()
    })
  })

  describe('ソート', () => {
    it('ソート切替ドロップダウンが表示される', () => {
      render(<ResultList {...defaultProps} />)
      const sortSelect = screen.getByRole('combobox', { name: 'ソート' })
      expect(sortSelect).toBeInTheDocument()
    })

    it('ソート変更でonSortChangeが呼ばれる', () => {
      const onSortChange = vi.fn()
      render(<ResultList {...defaultProps} onSortChange={onSortChange} />)

      const sortSelect = screen.getByRole('combobox', { name: 'ソート' })
      fireEvent.change(sortSelect, { target: { value: 'filingDateAsc' } })
      expect(onSortChange).toHaveBeenCalledWith('filingDateAsc')
    })
  })

  describe('選択', () => {
    it('ResultRowクリックでonSelectが呼ばれる', () => {
      const onSelect = vi.fn()
      render(<ResultList {...defaultProps} onSelect={onSelect} />)

      fireEvent.click(screen.getByText('九十九屋').closest('[role="button"]')!)
      expect(onSelect).toHaveBeenCalledWith('R-TM1-01')
    })

    it('選択中のResultRowが視覚的に区別される', () => {
      render(<ResultList {...defaultProps} selectedId="R-TM1-01" />)
      const selectedRow = screen.getByText('九十九屋').closest('[role="button"]')!
      expect(selectedRow.className).toContain('result-row--selected')
    })
  })

  describe('ローディング', () => {
    it('ローディング中にスケルトン表示（3件分）が表示される', () => {
      const { container } = render(<ResultList {...defaultProps} isLoading={true} />)
      const skeletons = container.querySelectorAll('.result-row--skeleton')
      expect(skeletons).toHaveLength(3)
    })
  })
})
