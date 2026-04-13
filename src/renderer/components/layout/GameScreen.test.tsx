import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { GameScreen } from './GameScreen'
import { useGameStore, _resetLoadedScenes } from '@renderer/stores/gameStore'
import { useSearchStore } from '@renderer/stores/searchStore'
import { useUiStore, initialUIState } from '@renderer/stores/uiStore'
import type { EpisodeData } from '@common/ipc-types'

const episodeData: EpisodeData = {
  episodeNumber: 1,
  title: '看板娘の名前',
  records: [],
  script: {
    scenes: [],
    startingSceneId: 'ep1-opening',
    phaseTransitionTriggers: { toPhase2: 'ep1-breakthrough', toEnding: 'ep1-truth' },
  },
  searchHints: [],
  hypotheses: [],
  eliminationPairings: [],
  comparisonDefinitions: [],
}

function resetStores(): void {
  _resetLoadedScenes()
  useGameStore.setState(useGameStore.getInitialState(), true)
  useSearchStore.setState(useSearchStore.getInitialState(), true)
  useUiStore.setState(initialUIState, true)
}

function mockWindowApi(): void {
  const api = {
    episodeLoad: vi.fn().mockResolvedValue({ success: true, data: episodeData }),
    saveList: vi.fn().mockResolvedValue({ success: true, data: [] }),
    saveWrite: vi.fn().mockResolvedValue({ success: true, data: undefined }),
    saveRead: vi.fn().mockResolvedValue({ success: true, data: null }),
    saveDelete: vi.fn().mockResolvedValue({ success: true, data: undefined }),
    getVersion: vi.fn().mockResolvedValue({ success: true, data: '1.0.0' }),
    quit: vi.fn(),
    episodeProgress: vi.fn().mockResolvedValue({ success: true, data: null }),
    onSaveLoaded: vi.fn(),
    removeAllListeners: vi.fn(),
  }
  Object.defineProperty(window, 'api', { value: api, writable: true, configurable: true })
}

describe('GameScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    resetStores()
    mockWindowApi()
  })

  it('ヘッダーにエピソードタイトルが表示される', () => {
    render(
      <GameScreen
        episodeData={episodeData}
        onOpenSaveLoad={vi.fn()}
        onOpenSettings={vi.fn()}
        version="0.1.0"
      />,
    )
    expect(screen.getByText('看板娘の名前')).toBeInTheDocument()
  })

  it('セーブ/ロードボタンが表示される', () => {
    render(
      <GameScreen
        episodeData={episodeData}
        onOpenSaveLoad={vi.fn()}
        onOpenSettings={vi.fn()}
        version="0.1.0"
      />,
    )
    expect(screen.getByText('セーブ/ロード')).toBeInTheDocument()
  })

  it('設定ボタンが表示される', () => {
    render(
      <GameScreen
        episodeData={episodeData}
        onOpenSaveLoad={vi.fn()}
        onOpenSettings={vi.fn()}
        version="0.1.0"
      />,
    )
    expect(screen.getByText('設定')).toBeInTheDocument()
  })

  it('照合セッションがアクティブなとき CrossReferenceView が表示される', () => {
    useGameStore.setState({
      crossReference: {
        activeSession: {
          mode: 'text',
          leftRecordId: 'R-TM1-01',
          rightRecordId: 'R-TM1-02',
          rows: [],
        },
        completedResults: [],
      },
    })
    render(
      <GameScreen
        episodeData={episodeData}
        onOpenSaveLoad={vi.fn()}
        onOpenSettings={vi.fn()}
        version="0.1.0"
      />,
    )
    expect(screen.getByText('テキスト対比')).toBeInTheDocument()
  })

  it('反論フェーズがアクティブなとき RebuttalView が表示される', () => {
    useGameStore.setState({
      activeRebuttal: {
        phase: 'npc-assertion',
        npcClaimText: 'テスト主張',
        claims: [],
        selectedClaimId: null,
        evidenceTray: [],
        evidenceRequirement: { mode: 'single', requiredCardIds: [] },
        wrongAttempts: 0,
        hintTexts: [],
        cooperativeText: '',
      },
    })
    render(
      <GameScreen
        episodeData={episodeData}
        onOpenSaveLoad={vi.fn()}
        onOpenSettings={vi.fn()}
        version="0.1.0"
      />,
    )
    expect(screen.getByText('テスト主張')).toBeInTheDocument()
  })

  it('仮説がある場合に仮説パネルが表示される', () => {
    useGameStore.setState({
      hypotheses: {
        hypotheses: [
          {
            id: 'hyp-1',
            episodeId: 1,
            text: 'テスト仮説',
            status: 'candidate',
          },
        ],
        eliminatedStack: [],
        isDisabled: false,
      },
    })
    render(
      <GameScreen
        episodeData={episodeData}
        onOpenSaveLoad={vi.fn()}
        onOpenSettings={vi.fn()}
        version="0.1.0"
      />,
    )
    expect(screen.getByRole('list', { name: '仮説パネル' })).toBeInTheDocument()
  })

  it('Phase 3 ending 時にヘッダー・調査ボードが非表示', () => {
    useGameStore.setState({
      phase: {
        phase: 3,
        subPhase: 'ending',
        isPlayerControlActive: true,
        currentEpisode: 1,
        playerChoice: null,
      },
    })
    const { container } = render(
      <GameScreen
        episodeData={episodeData}
        onOpenSaveLoad={vi.fn()}
        onOpenSettings={vi.fn()}
        version="0.1.0"
      />,
    )
    expect(container.querySelector('.game-screen__header')).toBeNull()
    expect(container.querySelector('.investigation-board')).toBeNull()
  })

  it('フッターにバージョン番号が表示される', () => {
    render(
      <GameScreen
        episodeData={episodeData}
        onOpenSaveLoad={vi.fn()}
        onOpenSettings={vi.fn()}
        version="0.1.0"
      />,
    )
    expect(screen.getByText('v0.1.0')).toBeInTheDocument()
  })
})
