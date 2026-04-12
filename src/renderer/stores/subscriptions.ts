import { useGameStore } from '@renderer/stores/gameStore'
import { useSearchStore } from '@renderer/stores/searchStore'
import { useUiStore } from '@renderer/stores/uiStore'
import { deriveUIStateFromPhase } from '@renderer/logic/phaseUIMapping'
import { canSave } from '@renderer/logic/saveControl'
import { buildSaveData } from '@renderer/logic/buildSaveData'
import type { PhaseState, GameState } from '@common/game-types'
import type { SearchState } from '@common/types/search'
import uiText from '@renderer/data/save-load-ui-text.json'

/**
 * ストア間連携（state_management.md §4.3.1, save_load.md §3.3）
 *
 * - gameStore.phase → uiStore フェーズ連動
 * - gameStore.phase → オートセーブ（フェーズ遷移成功後）
 *
 * @returns クリーンアップ関数（アンマウント時に呼び出す）
 */
export function setupSubscriptions(): () => void {
  const unsubPhase = useGameStore.subscribe(
    (state) => state.phase,
    (phase: PhaseState) => {
      const uiUpdate = deriveUIStateFromPhase(phase)
      useUiStore.setState(uiUpdate, false, 'deriveUIStateFromPhase')
    },
    { fireImmediately: true },
  )

  const unsubAutoSave = useGameStore.subscribe(
    (state) => state.phase,
    (phase: PhaseState) => {
      if (!canSave(phase)) return
      void performAutoSave()
    },
  )

  return () => {
    unsubPhase()
    unsubAutoSave()
  }
}

/** オートセーブ実行（save_load.md §3.3: スロット0へ非同期保存） */
async function performAutoSave(): Promise<void> {
  try {
    const full = useGameStore.getState()
    const gameState: GameState = {
      phase: full.phase,
      progress: full.progress,
      investigationBoard: full.investigationBoard,
      hypotheses: full.hypotheses,
      crossReference: full.crossReference,
      activeRebuttal: full.activeRebuttal,
      evaluation: full.evaluation,
      hintMode: full.hintMode,
    }
    const fullSearch = useSearchStore.getState()
    const searchState: SearchState = {
      searchForm: fullSearch.searchForm,
      validationErrors: fullSearch.validationErrors,
      results: fullSearch.results,
      sortOrder: fullSearch.sortOrder,
      currentPage: fullSearch.currentPage,
      totalPages: fullSearch.totalPages,
      totalHits: fullSearch.totalHits,
      selectedRecordId: fullSearch.selectedRecordId,
      selectedRecord: fullSearch.selectedRecord,
      activeTab: fullSearch.activeTab,
      searchHistory: fullSearch.searchHistory,
      isHistoryPanelOpen: fullSearch.isHistoryPanelOpen,
    }
    const saveData = buildSaveData(gameState, searchState, Date.now())
    const result = await window.api.saveWrite(0, saveData)
    if (result.success) {
      useUiStore.getState().showToast(uiText.toast.autoSaveSuccess)
    }
  } catch {
    // オートセーブ失敗はUI操作をブロックしない
  }
}
