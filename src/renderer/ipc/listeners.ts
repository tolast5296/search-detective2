import { useGameStore } from '@renderer/stores/gameStore'
import { useSearchStore } from '@renderer/stores/searchStore'
import type { SaveData } from '@common/ipc-types'

/**
 * IPC イベントリスナーを一括登録する（ipc_design.md §8.2）
 *
 * main→renderer のプッシュイベント（event:save-loaded）を受け取り、
 * Zustand ストアを直接復元する。
 *
 * @returns クリーンアップ関数
 */
export function setupIPCListeners(): () => void {
  window.api.onSaveLoaded((data: SaveData) => {
    useGameStore.setState(
      data.game as Parameters<typeof useGameStore.setState>[0],
      false,
      'onSaveLoaded',
    )
    useSearchStore.setState(
      data.search as Parameters<typeof useSearchStore.setState>[0],
      false,
      'onSaveLoaded',
    )
  })

  return cleanupIPCListeners
}

/**
 * IPC イベントリスナーを全解除する（ipc_design.md §8.2）
 */
export function cleanupIPCListeners(): void {
  window.api.removeAllListeners()
}
