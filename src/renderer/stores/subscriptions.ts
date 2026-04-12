import { useGameStore } from '@renderer/stores/gameStore'
import { useUiStore } from '@renderer/stores/uiStore'
import { deriveUIStateFromPhase } from '@renderer/logic/phaseUIMapping'
import type { PhaseState } from '@common/game-types'

/**
 * ストア間連携（state_management.md §4.3.1）
 *
 * gameStore.phase の変更を監視し、deriveUIStateFromPhase で算出した
 * UI状態を uiStore に反映する。アプリ初期化時に1回呼び出す。
 *
 * @returns クリーンアップ関数（アンマウント時に呼び出す）
 */
export function setupSubscriptions(): () => void {
  const unsubscribe = useGameStore.subscribe(
    (state) => state.phase,
    (phase: PhaseState) => {
      const uiUpdate = deriveUIStateFromPhase(phase)
      useUiStore.setState(uiUpdate, false, 'deriveUIStateFromPhase')
    },
    { fireImmediately: true },
  )

  return unsubscribe
}
