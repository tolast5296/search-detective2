import { useState, useEffect, useCallback } from 'react'
import type { SaveSlotMeta } from '@common/ipc-types'
import type { GameState } from '@common/game-types'
import type { SearchState } from '@common/types/search'
import { useGameStore } from '@renderer/stores/gameStore'
import { useSearchStore } from '@renderer/stores/searchStore'
import { useUiStore } from '@renderer/stores/uiStore'
import { buildSaveData } from '@renderer/logic/buildSaveData'
import uiText from '@renderer/data/save-load-ui-text.json'

/**
 * セーブ/ロード制御フック（data_flow.md §9）
 *
 * スロット一覧取得・セーブ実行・ロード実行を提供する。
 * SaveLoadScreen から使用する。
 */
export function useSaveLoad() {
  const [slots, setSlots] = useState<SaveSlotMeta[]>([])
  const [isProcessing, setIsProcessing] = useState(false)

  const refreshSlots = useCallback(async () => {
    const result = await window.api.saveList()
    if (result.success) {
      setSlots(result.data)
    }
  }, [])

  useEffect(() => {
    void refreshSlots()
  }, [refreshSlots])

  const save = useCallback(
    async (slotId: number) => {
      setIsProcessing(true)
      try {
        const gameState = extractGameState(useGameStore.getState())
        const searchState = extractSearchState(useSearchStore.getState())
        const saveData = buildSaveData(gameState, searchState, Date.now())

        const result = await window.api.saveWrite(slotId, saveData)
        if (result.success) {
          useUiStore.getState().showToast(uiText.toast.saveSuccess)
          await refreshSlots()
        } else {
          useUiStore.getState().setError({ message: result.error.message, isRecoverable: true })
        }
      } finally {
        setIsProcessing(false)
      }
    },
    [refreshSlots],
  )

  const load = useCallback(
    async (slotId: number) => {
      setIsProcessing(true)
      try {
        const result = await window.api.saveRead(slotId)
        if (result.success) {
          useGameStore.setState(result.data.game as Partial<GameState>)
          useSearchStore.setState(result.data.search as Partial<SearchState>)
          useUiStore.getState().showToast(uiText.toast.loadSuccess)
          await refreshSlots()
        } else {
          useUiStore.getState().setError({ message: result.error.message, isRecoverable: true })
        }
      } finally {
        setIsProcessing(false)
      }
    },
    [refreshSlots],
  )

  return { slots, isProcessing, save, load, refreshSlots }
}

/** アクション関数を除外してGameStateのみ抽出 */
function extractGameState(full: ReturnType<typeof useGameStore.getState>): GameState {
  return {
    phase: full.phase,
    progress: full.progress,
    investigationBoard: full.investigationBoard,
    hypotheses: full.hypotheses,
    crossReference: full.crossReference,
    activeRebuttal: full.activeRebuttal,
    evaluation: full.evaluation,
    hintMode: full.hintMode,
  }
}

/** アクション関数を除外してSearchStateのみ抽出 */
function extractSearchState(full: ReturnType<typeof useSearchStore.getState>): SearchState {
  return {
    searchForm: full.searchForm,
    validationErrors: full.validationErrors,
    results: full.results,
    sortOrder: full.sortOrder,
    currentPage: full.currentPage,
    totalPages: full.totalPages,
    totalHits: full.totalHits,
    selectedRecordId: full.selectedRecordId,
    selectedRecord: full.selectedRecord,
    activeTab: full.activeTab,
    searchHistory: full.searchHistory,
    isHistoryPanelOpen: full.isHistoryPanelOpen,
  }
}
