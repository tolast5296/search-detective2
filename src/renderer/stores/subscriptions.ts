import { useGameStore } from '@renderer/stores/gameStore'
import { useSearchStore } from '@renderer/stores/searchStore'
import { useUiStore } from '@renderer/stores/uiStore'
import { deriveUIStateFromPhase } from '@renderer/logic/phaseUIMapping'
import { canSave } from '@renderer/logic/saveControl'
import { buildSaveData } from '@renderer/logic/buildSaveData'
import { determineHintLevel } from '@renderer/logic/hintSystem'
import { audioManager } from '@renderer/audio/audioManager'
import type { PhaseState, GameState, HintMode } from '@common/game-types'
import type { SearchState } from '@common/types/search'
import type { HintLevel } from '@common/types/hint'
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

  const idleTimerInterval = setInterval(() => {
    const { idleTimer, hint } = useUiStore.getState()
    if (idleTimer.lastInteractionAt === 0) return

    const idleSeconds = (Date.now() - idleTimer.lastInteractionAt) / 1000
    const hintMode: HintMode = useUiStore.getState().settings.hintMode
    const newLevel: HintLevel = determineHintLevel(idleSeconds, hintMode)

    if (newLevel !== idleTimer.currentHintLevel) {
      useUiStore.setState(
        { idleTimer: { ...idleTimer, currentHintLevel: newLevel } },
        false,
        'idleTimer/updateLevel',
      )
    }

    if (newLevel > 0 && newLevel > idleTimer.currentHintLevel && !hint.isVisible) {
      // ヒントレベルが上がった場合にヒント表示をトリガーする
      // （実際のテキスト選択はエピソードデータが必要なため、レベル変化の通知のみ）
    }
  }, 1000)

  // uiStore.settings.masterVolume → AudioManager 音量同期
  const unsubVolume = useUiStore.subscribe(
    (state) => state.settings.masterVolume,
    (masterVolume: number) => {
      audioManager.setMasterVolume(masterVolume / 100)
    },
    { fireImmediately: true },
  )

  // uiStore.settings.hintMode → gameStore.hintMode 同期
  const unsubHintMode = useUiStore.subscribe(
    (state) => state.settings.hintMode,
    (hintMode: HintMode) => {
      useGameStore.setState({ hintMode }, false, 'syncHintMode')
    },
    { fireImmediately: true },
  )

  return () => {
    unsubPhase()
    unsubAutoSave()
    unsubVolume()
    unsubHintMode()
    clearInterval(idleTimerInterval)
  }
}

/** オートセーブ実行（save_load.md §3.3: スロット0へ非同期保存） */
async function performAutoSave(): Promise<void> {
  try {
    // プレイ時間を確定してからセーブデータを構築する
    useGameStore.getState().pauseSession()

    const full = useGameStore.getState()
    const gameState: GameState = {
      phase: full.phase,
      progress: full.progress,
      novel: full.novel,
      investigationBoard: full.investigationBoard,
      hypotheses: full.hypotheses,
      crossReference: full.crossReference,
      activeRebuttal: full.activeRebuttal,
      evaluation: full.evaluation,
      hintMode: full.hintMode,
      sessionStartTime: null,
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

    // セーブ完了後に計測を再開する
    useGameStore.getState().startSession()
  } catch {
    // オートセーブ失敗時も計測を再開する
    useGameStore.getState().startSession()
  }
}
