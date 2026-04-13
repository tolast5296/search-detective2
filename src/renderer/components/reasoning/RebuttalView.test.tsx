import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { RebuttalView } from './RebuttalView'
import { ClaimHighlight } from './ClaimHighlight'
import { EvidenceSetTray } from './EvidenceSetTray'
import { TextShatterAnimation } from './TextShatterAnimation'
import type {
  RebuttalState,
  FactCard,
  ClaimHighlight as ClaimHighlightData,
} from '@common/game-types'

// --- mock state ---
const mockAdvanceRebuttalState = vi.fn()
const mockSelectContradiction = vi.fn(() => ({ correct: false }))
const mockAddEvidenceToTray = vi.fn(() => ({ added: true }))
const mockRemoveEvidenceFromTray = vi.fn()
const mockClearEvidenceTray = vi.fn()
const mockSubmitEvidence = vi.fn(() => ({ correct: false, reason: 'wrong_evidence' }))
const mockEndRebuttal = vi.fn()
const mockShowToast = vi.fn()
const mockShowHint = vi.fn()

let mockActiveRebuttal: RebuttalState | null = null
let mockFactCards: FactCard[] = []

vi.mock('@renderer/stores/gameStore', () => ({
  useGameStore: (selector: (state: Record<string, unknown>) => unknown) => {
    const state = {
      activeRebuttal: mockActiveRebuttal,
      investigationBoard: { factCards: mockFactCards },
      hintMode: 'partner',
      advanceRebuttalState: mockAdvanceRebuttalState,
      selectContradiction: mockSelectContradiction,
      addEvidenceToTray: mockAddEvidenceToTray,
      removeEvidenceFromTray: mockRemoveEvidenceFromTray,
      clearEvidenceTray: mockClearEvidenceTray,
      submitEvidence: mockSubmitEvidence,
      endRebuttal: mockEndRebuttal,
    }
    return selector(state)
  },
}))

vi.mock('@renderer/stores/uiStore', () => ({
  useUiStore: (selector: (state: Record<string, unknown>) => unknown) => {
    const state = {
      showToast: mockShowToast,
      showHint: mockShowHint,
    }
    return selector(state)
  },
}))

const baseClaims: ClaimHighlightData[] = [
  { id: 'claim-1', text: '矛盾候補A', isCorrect: false, isDisabled: false },
  { id: 'claim-2', text: '矛盾候補B', isCorrect: true, isDisabled: false },
  { id: 'claim-3', text: '矛盾候補C', isCorrect: false, isDisabled: false },
]

const baseRebuttal: RebuttalState = {
  phase: 'claim-selection',
  npcClaimText:
    'これはテスト用の主張文です。矛盾候補Aがここにあります。矛盾候補Bもあります。矛盾候補Cも含まれています。',
  claims: baseClaims,
  selectedClaimId: null,
  evidenceTray: [],
  evidenceRequirement: { mode: 'single', requiredCardIds: ['fc-1'] },
  wrongAttempts: 0,
  hintTexts: ['ヒント1', 'ヒント2', 'ヒント3'],
  cooperativeText: '論理展開テキスト',
}

beforeEach(() => {
  vi.clearAllMocks()
  mockActiveRebuttal = null
  mockFactCards = []
})

describe('RebuttalView', () => {
  it('activeRebuttalがnullの場合は何も描画しない', () => {
    mockActiveRebuttal = null
    const { container } = render(<RebuttalView />)
    expect(container.firstChild).toBeNull()
  })

  it('NPC主張テキストが表示される', () => {
    mockActiveRebuttal = { ...baseRebuttal }
    render(<RebuttalView />)
    expect(screen.getByText(/テスト用の主張文/)).toBeInTheDocument()
  })

  it('矛盾候補がClaimHighlightとして表示される', () => {
    mockActiveRebuttal = { ...baseRebuttal }
    render(<RebuttalView />)
    expect(screen.getByRole('button', { name: '矛盾候補A' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '矛盾候補B' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '矛盾候補C' })).toBeInTheDocument()
  })

  it('証拠トレイが表示される', () => {
    mockActiveRebuttal = { ...baseRebuttal }
    render(<RebuttalView />)
    expect(screen.getByText('調査ボードからカードをドロップ')).toBeInTheDocument()
  })

  it('突きつけるボタンがカード0枚で無効化されている', () => {
    mockActiveRebuttal = { ...baseRebuttal }
    render(<RebuttalView />)
    const submitBtn = screen.getByRole('button', { name: '突きつける' })
    expect(submitBtn).toBeDisabled()
  })
})

describe('ClaimHighlight', () => {
  it('default状態でrole=buttonを持つ', () => {
    render(
      <ClaimHighlight
        id="c1"
        text="テスト矛盾"
        isDisabled={false}
        visualState="default"
        onSelect={vi.fn()}
      />,
    )
    const el = screen.getByRole('button', { name: 'テスト矛盾' })
    expect(el).toBeInTheDocument()
    expect(el).toHaveAttribute('aria-pressed', 'false')
  })

  it('selected状態でaria-pressed=trueになる', () => {
    render(
      <ClaimHighlight
        id="c1"
        text="テスト矛盾"
        isDisabled={false}
        visualState="selected"
        onSelect={vi.fn()}
      />,
    )
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true')
  })

  it('disabledの場合クリックでonSelectが呼ばれない', () => {
    const onSelect = vi.fn()
    render(
      <ClaimHighlight
        id="c1"
        text="テスト矛盾"
        isDisabled={true}
        visualState="default"
        onSelect={onSelect}
      />,
    )
    fireEvent.click(screen.getByRole('button'))
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('有効時にクリックでonSelectが呼ばれる', () => {
    const onSelect = vi.fn()
    render(
      <ClaimHighlight
        id="c1"
        text="テスト矛盾"
        isDisabled={false}
        visualState="default"
        onSelect={onSelect}
      />,
    )
    fireEvent.click(screen.getByRole('button'))
    expect(onSelect).toHaveBeenCalledWith('c1')
  })
})

describe('EvidenceSetTray', () => {
  const mockCard: FactCard = {
    id: 'fc-1',
    category: 'date',
    value: '2024-01-01',
    sourceRecordId: 'rec-1',
    sourceField: 'filing_date',
    position: { x: 0, y: 0 },
    isSelected: false,
  }

  it('カード0枚でドロップヒントが表示される', () => {
    render(
      <EvidenceSetTray
        cards={[]}
        mode="single"
        onDrop={vi.fn(() => ({ added: true }))}
        onRemove={vi.fn()}
        onClear={vi.fn()}
        onSubmit={vi.fn()}
        isSubmitDisabled={false}
      />,
    )
    expect(screen.getByText('調査ボードからカードをドロップ')).toBeInTheDocument()
  })

  it('カードが追加されるとFactCardMiniが表示される', () => {
    render(
      <EvidenceSetTray
        cards={[mockCard]}
        mode="single"
        onDrop={vi.fn(() => ({ added: true }))}
        onRemove={vi.fn()}
        onClear={vi.fn()}
        onSubmit={vi.fn()}
        isSubmitDisabled={false}
      />,
    )
    expect(screen.getByRole('listitem', { name: /日付/ })).toBeInTheDocument()
  })

  it('重複ドロップが拒否される', () => {
    const onDrop = vi.fn(() => ({ added: false, reason: 'duplicate' }))
    render(
      <EvidenceSetTray
        cards={[mockCard]}
        mode="single"
        onDrop={onDrop}
        onRemove={vi.fn()}
        onClear={vi.fn()}
        onSubmit={vi.fn()}
        isSubmitDisabled={false}
      />,
    )
    // ドロップイベントをシミュレート
    const tray = screen.getByRole('list')
    const dataTransfer = { getData: () => 'fc-1' }
    fireEvent.drop(tray, { dataTransfer })
    expect(onDrop).toHaveBeenCalledWith('fc-1')
  })
})

describe('TextShatterAnimation', () => {
  it('テキストが個別文字に分解される', () => {
    const onComplete = vi.fn()
    render(<TextShatterAnimation text="AB" onComplete={onComplete} />)
    // 各文字がinline-blockのspanとして描画される
    const chars = screen.getAllByText(/[AB]/)
    expect(chars.length).toBeGreaterThanOrEqual(2)
  })

  it('アニメーション完了後にonCompleteが呼ばれる', async () => {
    vi.useFakeTimers()
    const onComplete = vi.fn()
    render(<TextShatterAnimation text="テスト" onComplete={onComplete} />)

    // 全フェーズ完了まで進める (160 + 400 + 800 = 1360ms)
    await act(async () => {
      vi.advanceTimersByTime(1400)
    })

    expect(onComplete).toHaveBeenCalled()
    vi.useRealTimers()
  })
})
