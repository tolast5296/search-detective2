import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { HypothesisPanel } from './HypothesisPanel'
import { HypothesisCard as HypothesisCardComponent } from './HypothesisCard'
import { EliminationStack } from './EliminationStack'
import { EliminationOverlay } from './EliminationOverlay'
import type { HypothesisCard, EliminationPairing, FactCard } from '@common/game-types'

// --- mock state ---
const mockEliminateHypothesis = vi.fn(() => ({ eliminated: false, reason: 'wrong_pairing' }))
const mockShowToast = vi.fn()

let mockHypotheses: HypothesisCard[] = []
let mockEliminatedStack: string[] = []
let mockIsDisabled = false
let mockFactCards: FactCard[] = []

vi.mock('@renderer/stores/gameStore', () => ({
  useGameStore: Object.assign(
    (selector: (state: Record<string, unknown>) => unknown) => {
      const state = {
        hypotheses: {
          hypotheses: mockHypotheses,
          eliminatedStack: mockEliminatedStack,
          isDisabled: mockIsDisabled,
        },
        investigationBoard: { factCards: mockFactCards },
        eliminateHypothesis: mockEliminateHypothesis,
      }
      return selector(state)
    },
    {
      getState: () => ({
        hypotheses: {
          hypotheses: mockHypotheses,
          eliminatedStack: mockEliminatedStack,
          isDisabled: mockIsDisabled,
        },
      }),
    },
  ),
}))

vi.mock('@renderer/stores/uiStore', () => ({
  useUiStore: (selector: (state: Record<string, unknown>) => unknown) => {
    const state = { showToast: mockShowToast }
    return selector(state)
  },
}))

const sampleHypotheses: HypothesisCard[] = [
  { id: 'h-1', episodeId: 1, text: '自分の店のための手続き', status: 'candidate' },
  { id: 'h-2', episodeId: 1, text: '計画的な乗っ取り', status: 'candidate' },
  {
    id: 'h-3',
    episodeId: 1,
    text: '暖簾分け',
    status: 'locked',
    unlockCondition: { requiredEvidenceIds: ['ev-gap'] },
  },
]

const samplePairings: EliminationPairing[] = [
  { factCardRecordId: 'R-TM1-01', factCardField: 'goods', hypothesisId: 'h-1' },
  { factCardRecordId: 'R-TM1-02', factCardField: 'gap', hypothesisId: 'h-2' },
]

const sampleFactCard: FactCard = {
  id: 'fc-1',
  category: 'claim',
  value: '指定商品リスト',
  sourceRecordId: 'R-TM1-01',
  sourceField: 'goods',
  position: { x: 0, y: 0 },
  isSelected: true,
}

beforeEach(() => {
  vi.clearAllMocks()
  mockHypotheses = [...sampleHypotheses]
  mockEliminatedStack = []
  mockIsDisabled = false
  mockFactCards = [sampleFactCard]
})

// --- HypothesisPanel tests ---

describe('HypothesisPanel', () => {
  it('仮説がない場合は何も描画しない', () => {
    mockHypotheses = []
    const { container } = render(<HypothesisPanel correctPairings={samplePairings} />)
    expect(container.firstChild).toBeNull()
  })

  it('仮説カードが正しく描画される', () => {
    render(<HypothesisPanel correctPairings={samplePairings} />)
    expect(screen.getByText('自分の店のための手続き')).toBeInTheDocument()
    expect(screen.getByText('計画的な乗っ取り')).toBeInTheDocument()
  })

  it('ロック仮説は「???」テキストで表示される', () => {
    render(<HypothesisPanel correctPairings={samplePairings} />)
    expect(screen.getByText('???')).toBeInTheDocument()
  })

  it('disabled状態でaria-disabled属性が設定される', () => {
    mockIsDisabled = true
    render(<HypothesisPanel correctPairings={samplePairings} />)
    const panel = screen.getByRole('list')
    expect(panel).toHaveAttribute('aria-disabled', 'true')
  })

  it('パネルにrole=listとaria-labelが設定される', () => {
    render(<HypothesisPanel correctPairings={samplePairings} />)
    const panel = screen.getByRole('list')
    expect(panel).toHaveAttribute('aria-label', '仮説パネル')
  })
})

// --- HypothesisCard tests ---

describe('HypothesisCard', () => {
  it('candidate状態で仮説テキストが表示される', () => {
    render(
      <HypothesisCardComponent
        card={sampleHypotheses[0]}
        index={0}
        displayStatus="candidate"
        scale={1}
        isSurvivor={false}
      />,
    )
    expect(screen.getByText('自分の店のための手続き')).toBeInTheDocument()
    expect(screen.getByText('仮説①')).toBeInTheDocument()
  })

  it('locked状態で「???」テキストが表示される', () => {
    render(
      <HypothesisCardComponent
        card={sampleHypotheses[2]}
        index={2}
        displayStatus="locked"
        scale={1}
        isSurvivor={false}
      />,
    )
    expect(screen.getByText('???')).toBeInTheDocument()
    expect(screen.queryByText('暖簾分け')).not.toBeInTheDocument()
  })

  it('surviving状態で「真相」ラベルが表示される', () => {
    render(
      <HypothesisCardComponent
        card={sampleHypotheses[0]}
        index={0}
        displayStatus="surviving"
        scale={1.15}
        isSurvivor={true}
      />,
    )
    expect(screen.getByText('真相')).toBeInTheDocument()
  })

  it('disabled状態でaria-disabledが設定される', () => {
    render(
      <HypothesisCardComponent
        card={sampleHypotheses[0]}
        index={0}
        displayStatus="disabled"
        scale={1}
        isSurvivor={false}
      />,
    )
    const card = screen.getByRole('listitem')
    expect(card).toHaveAttribute('aria-disabled', 'true')
  })

  it('locked状態でaria-disabledが設定される', () => {
    render(
      <HypothesisCardComponent
        card={sampleHypotheses[2]}
        index={2}
        displayStatus="locked"
        scale={1}
        isSurvivor={false}
      />,
    )
    const card = screen.getByRole('listitem')
    expect(card).toHaveAttribute('aria-disabled', 'true')
  })

  it('candidate状態はドロップ可能（tabIndex=0）', () => {
    render(
      <HypothesisCardComponent
        card={sampleHypotheses[0]}
        index={0}
        displayStatus="candidate"
        scale={1}
        isSurvivor={false}
      />,
    )
    const card = screen.getByRole('listitem')
    expect(card).toHaveAttribute('tabIndex', '0')
  })

  it('locked状態はドロップ不可（tabIndex=-1）', () => {
    render(
      <HypothesisCardComponent
        card={sampleHypotheses[2]}
        index={2}
        displayStatus="locked"
        scale={1}
        isSurvivor={false}
      />,
    )
    const card = screen.getByRole('listitem')
    expect(card).toHaveAttribute('tabIndex', '-1')
  })
})

// --- EliminationStack tests ---

describe('EliminationStack', () => {
  it('消去0枚の場合は空のスペースを確保する', () => {
    const { container } = render(<EliminationStack eliminatedEntries={[]} />)
    expect(container.firstChild).toBeTruthy()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('消去カード数に応じたバッジが表示される', () => {
    const entries = [
      {
        hypothesis: { ...sampleHypotheses[0], status: 'eliminated' as const },
        factCardValue: '指定商品',
      },
      {
        hypothesis: { ...sampleHypotheses[1], status: 'eliminated' as const },
        factCardValue: '2ヶ月空白',
      },
    ]
    render(<EliminationStack eliminatedEntries={entries} />)
    expect(screen.getByText('×2')).toBeInTheDocument()
  })

  it('クリックでポップアップが開閉する', () => {
    const entries = [
      {
        hypothesis: { ...sampleHypotheses[0], status: 'eliminated' as const },
        factCardValue: '指定商品',
      },
    ]
    render(<EliminationStack eliminatedEntries={entries} />)

    expect(screen.queryByText('消去済み仮説一覧')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button'))
    expect(screen.getByText('消去済み仮説一覧')).toBeInTheDocument()
    expect(screen.getByText('自分の店のための手続き')).toBeInTheDocument()
  })

  it('aria-labelに消去数が含まれる', () => {
    const entries = [{ hypothesis: { ...sampleHypotheses[0], status: 'eliminated' as const } }]
    render(<EliminationStack eliminatedEntries={entries} />)
    expect(screen.getByRole('button')).toHaveAttribute('aria-label', '消去済み仮説: 1件')
  })
})

// --- EliminationOverlay tests ---

describe('EliminationOverlay', () => {
  it('isActive=falseの場合何も描画しない', () => {
    const onComplete = vi.fn()
    const { container } = render(<EliminationOverlay isActive={false} onComplete={onComplete} />)
    expect(container.firstChild).toBeNull()
    expect(onComplete).not.toHaveBeenCalled()
  })

  it('isActive=trueの場合SVGが描画される', () => {
    const onComplete = vi.fn()
    render(<EliminationOverlay isActive={true} onComplete={onComplete} />)
    const svg = document.querySelector('svg')
    expect(svg).toBeTruthy()
    expect(svg?.querySelectorAll('line')).toHaveLength(2)
  })

  it('アニメーション完了後にonCompleteが呼ばれる', async () => {
    const onComplete = vi.fn()
    vi.useFakeTimers()
    render(<EliminationOverlay isActive={true} onComplete={onComplete} />)

    vi.advanceTimersByTime(400)
    expect(onComplete).toHaveBeenCalledTimes(1)

    vi.useRealTimers()
  })
})
