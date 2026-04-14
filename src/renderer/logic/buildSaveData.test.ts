import { describe, it, expect } from 'vitest'
import { buildSaveData } from './buildSaveData'
import type { GameState } from '@common/game-types'
import type { SearchState } from '@common/types/search'

function createGameState(overrides?: Partial<GameState>): GameState {
  return {
    phase: {
      phase: 1,
      subPhase: null,
      isPlayerControlActive: true,
      currentEpisode: 1,
      playerChoice: null,
    },
    progress: {
      discoveredRecordIds: [],
      viewedRecordIds: [],
      viewedForeshadowingIds: [],
      autonomousStepsCompleted: 0,
      playTimeSeconds: 120,
    },
    investigationBoard: {
      factCards: [],
      connections: [],
      isReadOnly: false,
      isCollapsed: false,
      canvasScrollPosition: { x: 0, y: 0 },
    },
    novel: {
      currentSceneId: null,
      currentLineIndex: 0,
      isAutoMode: false,
      dialogueHistory: [],
    },
    hypotheses: { hypotheses: [], eliminatedStack: [], isDisabled: false },
    crossReference: { activeSession: null, completedResults: [] },
    activeRebuttal: null,
    evaluation: null,
    hintMode: 'partner',
    freeInvestigation: { discoveredNoiseRecordIds: [], subStoryProgress: {} },
    eventLog: [],
    sessionStartTime: null,
    ...overrides,
  }
}

function createSearchState(overrides?: Partial<SearchState>): SearchState {
  return {
    searchForm: {
      recordType: 'all',
      applicant: '',
      keyword: '',
      classificationCode: '',
      dateRange: { from: null, to: null },
      status: 'all',
    },
    validationErrors: [],
    results: [],
    sortOrder: 'filingDate',
    currentPage: 1,
    totalPages: 0,
    totalHits: 0,
    selectedRecordId: null,
    selectedRecord: null,
    activeTab: 'bibliography',
    searchHistory: [],
    isHistoryPanelOpen: false,
    ...overrides,
  }
}

describe('buildSaveData', () => {
  const NOW = new Date('2026-04-12T10:00:00Z').getTime()

  it('SaveData を正しく構築する', () => {
    const result = buildSaveData(createGameState(), createSearchState(), NOW)

    expect(result.version).toBe(1)
    expect(result.meta.episodeNumber).toBe(1)
    expect(result.meta.savedAt).toBe('2026-04-12T10:00:00.000Z')
    expect(result.meta.playTime).toBe(120)
    expect(result.game).toBeDefined()
    expect(result.search).toBeDefined()
  })

  it('FactCard.position を整数に丸める', () => {
    const game = createGameState({
      investigationBoard: {
        factCards: [
          {
            id: 'c1',
            category: 'date',
            value: 'test',
            sourceRecordId: 'r1',
            sourceField: 'f1',
            position: { x: 10.7, y: 20.3 },
            isSelected: false,
          },
        ],
        connections: [],
        isReadOnly: false,
        canvasScrollPosition: { x: 0, y: 0 },
      },
    })

    const result = buildSaveData(game, createSearchState(), NOW)
    const board = result.game as {
      investigationBoard: { factCards: Array<{ position: { x: number; y: number } }> }
    }
    expect(board.investigationBoard.factCards[0].position).toEqual({ x: 11, y: 20 })
  })

  it('searchHistory を最大50件に制限する', () => {
    const history = Array.from({ length: 60 }, (_, i) => ({
      id: `h${i}`,
      conditions: createSearchState().searchForm,
      hitCount: i,
      executedAt: new Date().toISOString(),
    }))
    const search = createSearchState({ searchHistory: history })

    const result = buildSaveData(createGameState(), search, NOW)
    const searchData = result.search as { searchHistory: unknown[] }
    expect(searchData.searchHistory).toHaveLength(50)
  })

  it('エピソード番号が meta.episodeNumber に反映される', () => {
    const game = createGameState({
      phase: {
        phase: 2,
        subPhase: null,
        isPlayerControlActive: true,
        currentEpisode: 3,
        playerChoice: null,
      },
    })

    const result = buildSaveData(game, createSearchState(), NOW)
    expect(result.meta.episodeNumber).toBe(3)
  })
})
