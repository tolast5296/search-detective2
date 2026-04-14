import type { SaveData, SaveMeta } from '@common/ipc-types'
import type { GameState } from '@common/game-types'
import type { SearchState } from '@common/types/search'

const CURRENT_SAVE_VERSION = 1
const MAX_SEARCH_HISTORY = 50

/**
 * SaveData構築（save_load.md §2.1, §5.1）
 *
 * gameStore / searchStore のスナップショットからSaveDataを組み立てる純関数。
 * - FactCard.position を Math.round() で整数化
 * - searchHistory を最大50件に制限
 */
export function buildSaveData(
  gameState: GameState,
  searchState: SearchState,
  now: number,
): SaveData {
  const game: Record<string, unknown> = {
    phase: gameState.phase,
    progress: gameState.progress,
    investigationBoard: {
      ...gameState.investigationBoard,
      factCards: gameState.investigationBoard.factCards.map((card) => ({
        ...card,
        position: {
          x: Math.round(card.position.x),
          y: Math.round(card.position.y),
        },
      })),
    },
    hypotheses: gameState.hypotheses,
    crossReference: gameState.crossReference,
    activeRebuttal: gameState.activeRebuttal,
    evaluation: gameState.evaluation,
    hintMode: gameState.hintMode,
    freeInvestigation: gameState.freeInvestigation,
    eventLog: gameState.eventLog,
  }

  const search: Record<string, unknown> = {
    searchForm: searchState.searchForm,
    validationErrors: searchState.validationErrors,
    results: searchState.results,
    sortOrder: searchState.sortOrder,
    currentPage: searchState.currentPage,
    totalPages: searchState.totalPages,
    totalHits: searchState.totalHits,
    selectedRecordId: searchState.selectedRecordId,
    selectedRecord: searchState.selectedRecord,
    activeTab: searchState.activeTab,
    searchHistory: searchState.searchHistory.slice(0, MAX_SEARCH_HISTORY),
    isHistoryPanelOpen: searchState.isHistoryPanelOpen,
  }

  const meta: SaveMeta = {
    episodeNumber: gameState.phase.currentEpisode,
    savedAt: new Date(now).toISOString(),
    playTime: gameState.progress.playTimeSeconds,
  }

  return { version: CURRENT_SAVE_VERSION, game, search, meta }
}
