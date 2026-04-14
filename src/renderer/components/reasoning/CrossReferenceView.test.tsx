import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { CrossReferenceView } from './CrossReferenceView'
import { ComparisonTable } from './ComparisonTable'
import { JudgmentRadio } from './JudgmentRadio'
import { DiffHighlight } from './DiffHighlight'
import { ResultSummaryDialog } from './ResultSummaryDialog'
import type { CrossReferenceRow, ComparisonAnswer, CrossReferenceMode } from '@common/game-types'

// gameStoreモック
const mockSetRowJudgment = vi.fn()
const mockCompleteCrossReference = vi.fn()
const mockCloseCrossReference = vi.fn()

vi.mock('@renderer/stores/gameStore', () => ({
  useGameStore: (selector: (state: Record<string, unknown>) => unknown) => {
    const state = {
      crossReference: {
        activeSession: mockActiveSession,
        completedResults: [],
      },
      setRowJudgment: mockSetRowJudgment,
      completeCrossReference: mockCompleteCrossReference,
      closeCrossReference: mockCloseCrossReference,
    }
    return selector(state)
  },
}))

let mockActiveSession: {
  mode: CrossReferenceMode
  leftRecordId: string
  rightRecordId: string
  rows: CrossReferenceRow[]
  timelineEvents?: unknown[]
  gapHighlights?: unknown[]
} | null = null

const sampleRows: CrossReferenceRow[] = [
  { fieldName: '出願人', leftValue: '山瀬 彩', rightValue: '山瀬 彩', judgment: null },
  { fieldName: '指定商品', leftValue: '和生菓子', rightValue: '洋菓子', judgment: null },
  { fieldName: '区分', leftValue: '第30類', rightValue: '第30類', judgment: null },
]

beforeEach(() => {
  vi.clearAllMocks()
  mockActiveSession = {
    mode: 'text',
    leftRecordId: 'R-TM1-01',
    rightRecordId: 'R-TM1-02',
    rows: sampleRows,
  }
})

describe('CrossReferenceView', () => {
  it('activeSessionがnullの場合何も描画しない', () => {
    mockActiveSession = null
    const { container } = render(<CrossReferenceView />)
    expect(container.firstChild).toBeNull()
  })

  it('activeSession存在時にヘッダー・テーブル・フッターを描画する', () => {
    render(<CrossReferenceView />)
    expect(screen.getByText('← 戻る')).toBeInTheDocument()
    expect(screen.getByText('テキスト対比')).toBeInTheDocument()
    expect(screen.getByText('照合完了')).toBeInTheDocument()
  })

  it('戻るボタンクリックでcloseCrossReferenceが呼ばれる', () => {
    render(<CrossReferenceView />)
    fireEvent.click(screen.getByText('← 戻る'))
    expect(mockCloseCrossReference).toHaveBeenCalledTimes(1)
  })

  it('全行未判定時は照合完了ボタンが非活性', () => {
    render(<CrossReferenceView />)
    const completeButtons = screen.getAllByText('照合完了')
    completeButtons.forEach((btn) => {
      expect(btn.closest('button')).toBeDisabled()
    })
  })

  it('全行判定完了で照合完了ボタンが活性化する', () => {
    render(<CrossReferenceView />)
    // 3行分のラジオを選択（○一致の「○」ボタンを各行でクリック）
    const matchButtons = screen.getAllByRole('radio', { name: '○一致' })
    matchButtons.forEach((btn) => fireEvent.click(btn))

    const completeButtons = screen.getAllByText('照合完了')
    // ヘッダー側のボタンが活性化
    const headerBtn = completeButtons.find((btn) => !btn.closest('button')?.disabled)
    expect(headerBtn).toBeDefined()
  })
})

describe('ComparisonTable', () => {
  const defaultProps = {
    leftLabel: 'R-TM1-01',
    rightLabel: 'R-TM1-02',
    rows: sampleRows,
    judgments: new Map<string, ComparisonAnswer>(),
    consecutiveErrors: new Map<string, number>(),
    onJudge: vi.fn(),
  }

  it('対比行データが正しく表示される', () => {
    render(<ComparisonTable {...defaultProps} />)
    expect(screen.getAllByText('出願人')).toHaveLength(2)
    expect(screen.getAllByText('指定商品')).toHaveLength(2)
    expect(screen.getAllByText('区分')).toHaveLength(2)
    expect(screen.getAllByText('山瀬 彩').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('和生菓子')).toBeInTheDocument()
  })

  it('ヘッダーにレコードIDが表示される', () => {
    render(<ComparisonTable {...defaultProps} />)
    expect(screen.getByText('R-TM1-01')).toBeInTheDocument()
    expect(screen.getByText('R-TM1-02')).toBeInTheDocument()
  })

  it('DiffHighlightが差分箇所を正しくハイライトする', () => {
    const propsWithErrors = {
      ...defaultProps,
      consecutiveErrors: new Map([['1', 2]]),
    }
    const { container } = render(<ComparisonTable {...propsWithErrors} />)
    const highlights = container.querySelectorAll('.diff-highlight__mark')
    expect(highlights.length).toBeGreaterThan(0)
  })
})

describe('JudgmentRadio', () => {
  it('setRowJudgmentが正しく呼ばれる', () => {
    const onJudge = vi.fn()
    render(<JudgmentRadio rowId="0" currentJudgment={null} onJudge={onJudge} />)
    fireEvent.click(screen.getByRole('radio', { name: '○一致' }))
    expect(onJudge).toHaveBeenCalledWith('0', 'match')
  })

  it('3つの判定オプションが表示される', () => {
    render(<JudgmentRadio rowId="0" currentJudgment={null} onJudge={vi.fn()} />)
    expect(screen.getByRole('radio', { name: '○一致' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: '×不一致' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: '△不明' })).toBeInTheDocument()
  })

  it('disabled時にクリックしてもonJudgeが呼ばれない', () => {
    const onJudge = vi.fn()
    render(<JudgmentRadio rowId="0" currentJudgment={null} onJudge={onJudge} disabled />)
    fireEvent.click(screen.getByRole('radio', { name: '○一致' }))
    expect(onJudge).not.toHaveBeenCalled()
  })

  it('選択済みのチップにaria-checked=trueが設定される', () => {
    render(<JudgmentRadio rowId="0" currentJudgment="match" onJudge={vi.fn()} />)
    expect(screen.getByRole('radio', { name: '○一致' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('radio', { name: '×不一致' })).toHaveAttribute('aria-checked', 'false')
  })
})

describe('DiffHighlight', () => {
  it('showDiff=falseの場合テキストをそのまま表示', () => {
    render(<DiffHighlight textA="abc" textB="xyz" showDiff={false} />)
    expect(screen.getByText('xyz')).toBeInTheDocument()
  })

  it('showDiff=trueで差分箇所をハイライトする', () => {
    const { container } = render(<DiffHighlight textA="和菓子" textB="洋菓子" showDiff={true} />)
    const marks = container.querySelectorAll('.diff-highlight__mark')
    expect(marks.length).toBeGreaterThan(0)
  })

  it('同一テキストの場合ハイライトなし', () => {
    const { container } = render(<DiffHighlight textA="同じ" textB="同じ" showDiff={true} />)
    const marks = container.querySelectorAll('.diff-highlight__mark')
    expect(marks).toHaveLength(0)
  })
})

describe('ResultSummaryDialog', () => {
  const defaultProps = {
    summary: '○2 / ×1 / △0',
    resultCardTexts: ['照合結果テキスト1'],
    onAddToBoard: vi.fn(),
    onClose: vi.fn(),
  }

  it('サマリーと結果カードテキストが表示される', () => {
    render(<ResultSummaryDialog {...defaultProps} />)
    expect(screen.getByText('照合結果')).toBeInTheDocument()
    expect(screen.getByText('○2 / ×1 / △0')).toBeInTheDocument()
    expect(screen.getByText('照合結果テキスト1')).toBeInTheDocument()
  })

  it('調査ボードに追加ボタンクリックでonAddToBoardが呼ばれる', () => {
    render(<ResultSummaryDialog {...defaultProps} />)
    fireEvent.click(screen.getByText('調査ボードに追加'))
    expect(defaultProps.onAddToBoard).toHaveBeenCalledTimes(1)
  })

  it('閉じるボタンクリックでonCloseが呼ばれる', () => {
    render(<ResultSummaryDialog {...defaultProps} />)
    fireEvent.click(screen.getByText('閉じる'))
    expect(defaultProps.onClose).toHaveBeenCalledTimes(1)
  })

  it('バックドロップクリックでonCloseが呼ばれる', () => {
    const { container } = render(<ResultSummaryDialog {...defaultProps} />)
    const backdrop = container.querySelector('.result-dialog__backdrop')
    if (backdrop) fireEvent.click(backdrop)
    expect(defaultProps.onClose).toHaveBeenCalled()
  })
})
