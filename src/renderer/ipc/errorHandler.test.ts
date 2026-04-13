import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { setupErrorHandler, isRecoverableError } from './errorHandler'
import { useUiStore } from '@renderer/stores/uiStore'
import { initialUIState } from '@renderer/stores/uiStore'

describe('errorHandler', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useUiStore.setState(initialUIState)
  })

  describe('isRecoverableError', () => {
    it('SAVE_WRITE_FAILED は回復可能と判定する', () => {
      expect(isRecoverableError('SAVE_WRITE_FAILED')).toBe(true)
    })

    it('SAVE_NOT_FOUND は回復可能と判定する', () => {
      expect(isRecoverableError('SAVE_NOT_FOUND')).toBe(true)
    })

    it('SAVE_CORRUPTED は回復可能と判定する', () => {
      expect(isRecoverableError('SAVE_CORRUPTED')).toBe(true)
    })

    it('EPISODE_NOT_FOUND は回復不可能と判定する', () => {
      expect(isRecoverableError('EPISODE_NOT_FOUND')).toBe(false)
    })

    it('UNKNOWN は回復不可能と判定する', () => {
      expect(isRecoverableError('UNKNOWN')).toBe(false)
    })

    it('INVALID_REQUEST は回復不可能と判定する', () => {
      expect(isRecoverableError('INVALID_REQUEST')).toBe(false)
    })
  })

  describe('setupErrorHandler', () => {
    let cleanup: () => void

    afterEach(() => {
      cleanup?.()
    })

    it('未処理 Promise rejection をキャッチしてエラー状態を設定する', () => {
      cleanup = setupErrorHandler()

      const rejectedPromise = Promise.reject(new Error('テスト非同期エラー'))
      rejectedPromise.catch(() => {}) // vitest の unhandled rejection 検出を回避

      const event = new PromiseRejectionEvent('unhandledrejection', {
        promise: rejectedPromise,
        reason: new Error('テスト非同期エラー'),
      })
      window.dispatchEvent(event)

      const { error } = useUiStore.getState()
      expect(error).not.toBeNull()
      expect(error!.message).toBe('テスト非同期エラー')
      expect(error!.isRecoverable).toBe(false)
    })

    it('Error以外のrejection理由も文字列として処理する', () => {
      cleanup = setupErrorHandler()

      const rejectedPromise = Promise.reject('文字列エラー')
      rejectedPromise.catch(() => {}) // vitest の unhandled rejection 検出を回避

      const event = new PromiseRejectionEvent('unhandledrejection', {
        promise: rejectedPromise,
        reason: '文字列エラー',
      })
      window.dispatchEvent(event)

      const { error } = useUiStore.getState()
      expect(error).not.toBeNull()
      expect(error!.message).toBe('文字列エラー')
    })

    it('クリーンアップ後はイベントリスナーが解除される', () => {
      cleanup = setupErrorHandler()
      cleanup()

      const rejectedPromise = Promise.reject(new Error('クリーンアップ後'))
      rejectedPromise.catch(() => {}) // vitest の unhandled rejection 検出を回避

      const event = new PromiseRejectionEvent('unhandledrejection', {
        promise: rejectedPromise,
        reason: new Error('クリーンアップ後'),
      })
      window.dispatchEvent(event)

      const { error } = useUiStore.getState()
      expect(error).toBeNull()
    })
  })
})
