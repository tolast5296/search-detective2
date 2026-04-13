import { useUiStore } from '@renderer/stores/uiStore'
import type { IPCErrorCode } from '@common/ipc-types'

/** IPCエラーコードの回復可能性マッピング（ipc_design.md §7） */
const ERROR_RECOVERABILITY: Record<IPCErrorCode, boolean> = {
  SAVE_NOT_FOUND: true,
  SAVE_WRITE_FAILED: true,
  SAVE_CORRUPTED: true,
  EPISODE_NOT_FOUND: false,
  INVALID_REQUEST: false,
  UNKNOWN: false,
}

/** IPCエラーコードが回復可能かどうかを判定する */
export function isRecoverableError(code: IPCErrorCode): boolean {
  return ERROR_RECOVERABILITY[code] ?? false
}

/**
 * グローバルエラーハンドラーを登録する（state_management.md §4.3）
 *
 * - 未処理 Promise rejection をキャッチして uiStore に集約する
 * - isRecoverable: true のエラーはトースト表示
 * - isRecoverable: false のエラーはエラーダイアログ表示
 *
 * @returns クリーンアップ関数
 */
export function setupErrorHandler(): () => void {
  const handleUnhandledRejection = (event: PromiseRejectionEvent): void => {
    event.preventDefault()

    const message =
      event.reason instanceof Error
        ? event.reason.message
        : String(event.reason ?? '不明なエラーが発生しました')

    console.error('[ErrorHandler] Unhandled rejection:', event.reason)

    useUiStore.getState().setError({
      message,
      isRecoverable: false,
    })
  }

  window.addEventListener('unhandledrejection', handleUnhandledRejection)

  return () => {
    window.removeEventListener('unhandledrejection', handleUnhandledRejection)
  }
}
