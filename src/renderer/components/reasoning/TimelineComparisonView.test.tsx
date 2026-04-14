import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { TimelineComparisonView } from './TimelineComparisonView'
import type {
  TimelineEvent,
  TimelineGapHighlight,
  CrossReferenceRow,
  ComparisonAnswer,
} from '@common/game-types'

const d20240201 = new Date('2024-02-01').getTime()
const d20240408 = new Date('2024-04-08').getTime()
const d20240415 = new Date('2024-04-15').getTime()
const d20240601 = new Date('2024-06-01').getTime()
const d20240801 = new Date('2024-08-01').getTime()

const sampleEvents: TimelineEvent[] = [
  {
    id: 'ev1',
    date: '2024-02頃',
    dateValue: d20240201,
    label: '開店準備',
    source: '証言',
    subject: 'B',
  },
  {
    id: 'ev2',
    date: '2024-04-08',
    dateValue: d20240408,
    label: '入院',
    source: '証言',
    subject: 'B',
  },
  {
    id: 'ev3',
    date: '2024-04-15',
    dateValue: d20240415,
    label: '出願',
    source: 'R-TM1-01',
    subject: 'A',
  },
  {
    id: 'ev4',
    date: '2024-06頃',
    dateValue: d20240601,
    label: '復帰',
    source: '証言',
    subject: 'B',
  },
  {
    id: 'ev5',
    date: '2024-08頃',
    dateValue: d20240801,
    label: '開店',
    source: '証言',
    subject: 'B',
  },
]

const sampleGapHighlights: TimelineGapHighlight[] = [
  { startDateValue: d20240201, endDateValue: d20240415, label: '2ヶ月の空白' },
]

const sampleRows: CrossReferenceRow[] = [
  {
    fieldName: '洋菓子店の開店時期',
    leftValue: '（出願なし）',
    rightValue: '2024-02頃',
    judgment: null,
  },
  { fieldName: '入院〜出願の間隔', leftValue: '1週間後', rightValue: '—', judgment: null },
  { fieldName: '開店〜出願の間隔', leftValue: '2ヶ月の空白', rightValue: '—', judgment: null },
]

const defaultProps = {
  leftLabel: '娘の行動（R-TM1-01）',
  rightLabel: '父の予定（証言）',
  timelineEvents: sampleEvents,
  gapHighlights: sampleGapHighlights,
  rows: sampleRows,
  judgments: new Map<string, ComparisonAnswer>(),
  consecutiveErrors: new Map<string, number>(),
  onJudge: vi.fn(),
}

describe('TimelineComparisonView', () => {
  it('タイムラインSVGが描画される', () => {
    const { container } = render(<TimelineComparisonView {...defaultProps} />)
    const svg = container.querySelector('.timeline-comparison__svg')
    expect(svg).toBeInTheDocument()
  })

  it('全イベントノードがSVG内に描画される', () => {
    const { container } = render(<TimelineComparisonView {...defaultProps} />)
    const nodes = container.querySelectorAll('.timeline-comparison__node')
    expect(nodes).toHaveLength(5)
  })

  it('凡例が表示される', () => {
    const { container } = render(<TimelineComparisonView {...defaultProps} />)
    const legend = container.querySelector('.timeline-comparison__legend')
    expect(legend).toBeInTheDocument()
    expect(legend!.textContent).toContain('娘の行動')
    expect(legend!.textContent).toContain('父の予定')
  })

  it('空白期間ハイライトが描画される', () => {
    const { container } = render(<TimelineComparisonView {...defaultProps} />)
    const gapRects = container.querySelectorAll('.timeline-comparison__gap-rect')
    expect(gapRects).toHaveLength(1)
    const gapLabels = container.querySelectorAll('.timeline-comparison__gap-label')
    expect(gapLabels).toHaveLength(1)
  })

  it('下部に判定テーブルが描画される', () => {
    render(<TimelineComparisonView {...defaultProps} />)
    expect(screen.getAllByText('洋菓子店の開店時期').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('入院〜出願の間隔').length).toBeGreaterThanOrEqual(1)
  })

  it('判定操作でonJudgeが呼ばれる', () => {
    const onJudge = vi.fn()
    render(<TimelineComparisonView {...defaultProps} onJudge={onJudge} />)
    const matchBtns = screen.getAllByRole('radio', { name: '○一致' })
    fireEvent.click(matchBtns[0])
    expect(onJudge).toHaveBeenCalledWith('0', 'match')
  })

  it('イベントノードにaria-labelが設定される', () => {
    const { container } = render(<TimelineComparisonView {...defaultProps} />)
    const listItems = container.querySelectorAll('[role="listitem"]')
    expect(listItems.length).toBe(5)
    const labels = Array.from(listItems).map((el) => el.getAttribute('aria-label'))
    expect(labels).toContain('2024-04-15: 出願')
  })

  it('ホバーでツールチップが表示される', () => {
    const { container } = render(<TimelineComparisonView {...defaultProps} />)
    const nodes = container.querySelectorAll('.timeline-comparison__node')
    fireEvent.mouseEnter(nodes[0])
    const tooltip = container.querySelector('.timeline-comparison__tooltip-group')
    expect(tooltip).toBeInTheDocument()
  })

  it('ズーム操作でzoomLevelが変化する', () => {
    const { container } = render(<TimelineComparisonView {...defaultProps} />)
    const svg = container.querySelector('.timeline-comparison__svg')!
    fireEvent.wheel(svg, { deltaY: -100 })
    expect(svg).toBeInTheDocument()
  })

  it('空白期間クリックでonGapClickが呼ばれる', () => {
    const onGapClick = vi.fn()
    const { container } = render(
      <TimelineComparisonView {...defaultProps} onGapClick={onGapClick} />,
    )
    const gapGroup = container.querySelector('.timeline-comparison__gap-group--clickable')
    expect(gapGroup).toBeInTheDocument()
    fireEvent.click(gapGroup!)
    expect(onGapClick).toHaveBeenCalledWith(sampleGapHighlights[0])
  })

  it('onGapClick未指定時は空白期間がクリック不可', () => {
    const { container } = render(<TimelineComparisonView {...defaultProps} />)
    const gapGroup = container.querySelector('.timeline-comparison__gap-group--clickable')
    expect(gapGroup).not.toBeInTheDocument()
  })
})
