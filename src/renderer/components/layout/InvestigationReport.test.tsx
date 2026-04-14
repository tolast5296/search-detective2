import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { InvestigationReport } from './InvestigationReport'
import { useGameStore } from '@renderer/stores/gameStore'
import type { EvaluationMetrics } from '@common/game-types'

const allRecordLabels = [
  { id: 'R-TM1-01', label: '九十九屋商標' },
  { id: 'R-TM1-02', label: '先行商標A' },
  { id: 'R-TM1-03', label: '暫簾分け証拠' },
]

const mockEvaluation: EvaluationMetrics = {
  thoroughness: 3,
  reasoning: 2,
  efficiency: 2,
  curiosity: 1,
  recordsViewed: 8,
  totalRecords: 10,
  correctAnswers: 7,
  totalAttempts: 10,
  searchCount: 12,
  freeDiscoveries: 0,
}

function renderReport(overrides?: Partial<EvaluationMetrics>) {
  const onReplay = vi.fn()
  const onEpisodeSelect = vi.fn()
  const evaluation = overrides ? { ...mockEvaluation, ...overrides } : mockEvaluation

  useGameStore.setState({
    evaluation,
    phase: {
      phase: 3,
      subPhase: 'ending',
      isPlayerControlActive: false,
      currentEpisode: 1,
      playerChoice: null,
    },
    progress: {
      discoveredRecordIds: [],
      viewedRecordIds: ['R-TM1-01'],
      viewedForeshadowingIds: [],
      autonomousStepsCompleted: 0,
      playTimeSeconds: 0,
    },
    hintMode: 'partner',
  })

  const result = render(
    <InvestigationReport
      allRecordLabels={allRecordLabels}
      episodeTitle="看板娘の名前"
      onReplay={onReplay}
      onEpisodeSelect={onEpisodeSelect}
    />,
  )

  return { ...result, onReplay, onEpisodeSelect }
}

describe('InvestigationReport', () => {
  beforeEach(() => {
    useGameStore.setState(useGameStore.getInitialState(), true)
  })

  it('evaluation=null のとき何も表示しない', () => {
    const { container } = render(
      <InvestigationReport
        allRecordLabels={allRecordLabels}
        episodeTitle="看板娘の名前"
        onReplay={vi.fn()}
        onEpisodeSelect={vi.fn()}
      />,
    )
    expect(container.innerHTML).toBe('')
  })

  it('公文書ヘッダーが表示される', () => {
    renderReport()
    expect(screen.getByText('調 査 報 告 書')).toBeInTheDocument()
    expect(screen.getByText('INV-EP01-001')).toBeInTheDocument()
    expect(screen.getByText('担当調査官: パテ太郎')).toBeInTheDocument()
  })

  it('4軸評価が表示される', () => {
    renderReport()
    expect(screen.getByText('徹底度')).toBeInTheDocument()
    expect(screen.getByText('推理力')).toBeInTheDocument()
    expect(screen.getByText('効率性')).toBeInTheDocument()
    expect(screen.getByText('好奇心')).toBeInTheDocument()
  })

  it('★のaria-labelが正しく設定される', () => {
    renderReport()
    expect(screen.getByRole('img', { name: '徹底度: 星3つ（3段階中）' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: '推理力: 星2つ（3段階中）' })).toBeInTheDocument()
  })

  it('総合ランクが表示される（合計8 → Bランク）', () => {
    renderReport()
    expect(screen.getByText('B')).toBeInTheDocument()
    expect(screen.getByText(/まだ見落としがあるかもしれないな/)).toBeInTheDocument()
  })

  it('全軸★3でSランクと朱印「極」が表示される', () => {
    renderReport({ thoroughness: 3, reasoning: 3, efficiency: 3, curiosity: 3 })
    expect(screen.getByText('S')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: '最高評価: 極' })).toBeInTheDocument()
  })

  it('Sランク以外では朱印が表示されない', () => {
    renderReport()
    expect(screen.queryByRole('img', { name: '最高評価: 極' })).not.toBeInTheDocument()
  })

  it('見逃した手がかりが伏せ字で表示される', () => {
    renderReport()
    // R-TM1-01 は viewedRecordIds に含まれるので表示されない
    // R-TM1-02, R-TM1-03 が見逃し
    expect(screen.getByText('未発見の手がかり: 2件')).toBeInTheDocument()
    expect(screen.getByText(/R-TM1-02/)).toBeInTheDocument()
  })

  it('全レコード発見済みなら「全ての手がかりを発見しました」が表示される', () => {
    useGameStore.setState({
      evaluation: mockEvaluation,
      phase: {
        phase: 3,
        subPhase: 'ending',
        isPlayerControlActive: false,
        currentEpisode: 1,
        playerChoice: null,
      },
      progress: {
        discoveredRecordIds: [],
        viewedRecordIds: ['R-TM1-01', 'R-TM1-02', 'R-TM1-03'],
        viewedForeshadowingIds: [],
        autonomousStepsCompleted: 0,
        playTimeSeconds: 0,
      },
      hintMode: 'partner',
    })
    render(
      <InvestigationReport
        allRecordLabels={allRecordLabels}
        episodeTitle="看板娘の名前"
        onReplay={vi.fn()}
        onEpisodeSelect={vi.fn()}
      />,
    )
    expect(screen.getByText('全ての手がかりを発見しました')).toBeInTheDocument()
  })

  it('リプレイボタンでonReplayが呼ばれる', () => {
    const { onReplay } = renderReport()
    fireEvent.click(screen.getByText('リプレイ'))
    expect(onReplay).toHaveBeenCalledOnce()
  })

  it('エピソード選択ボタンでonEpisodeSelectが呼ばれる', () => {
    const { onEpisodeSelect } = renderReport()
    fireEvent.click(screen.getByText('エピソード選択'))
    expect(onEpisodeSelect).toHaveBeenCalledOnce()
  })

  it('自力捜査モードで名探偵バッジが表示される', () => {
    useGameStore.setState({
      evaluation: mockEvaluation,
      phase: {
        phase: 3,
        subPhase: 'ending',
        isPlayerControlActive: false,
        currentEpisode: 1,
        playerChoice: null,
      },
      progress: {
        discoveredRecordIds: [],
        viewedRecordIds: ['R-TM1-01'],
        viewedForeshadowingIds: [],
        autonomousStepsCompleted: 0,
        playTimeSeconds: 0,
      },
      hintMode: 'solo',
    })
    render(
      <InvestigationReport
        allRecordLabels={allRecordLabels}
        episodeTitle="看板娘の名前"
        onReplay={vi.fn()}
        onEpisodeSelect={vi.fn()}
      />,
    )
    expect(screen.getByRole('img', { name: '名探偵バッジ取得' })).toBeInTheDocument()
  })

  it('ヒント段階セクションが表示される', () => {
    renderReport()
    expect(screen.getByText('ヒント段階')).toBeInTheDocument()
    expect(screen.getByText('相棒')).toBeInTheDocument()
  })
})
