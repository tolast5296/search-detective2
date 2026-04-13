import { describe, it, expect, beforeEach } from 'vitest'
import { useUiStore, initialUIState } from './uiStore'

describe('uiStore', () => {
  beforeEach(() => {
    useUiStore.setState(useUiStore.getInitialState(), true)
  })

  describe('初期状態', () => {
    it('isLoading が false で初期化される', () => {
      expect(useUiStore.getState().isLoading).toBe(false)
    })

    it('error が null で初期化される', () => {
      expect(useUiStore.getState().error).toBeNull()
    })

    it('emptyState が null で初期化される', () => {
      expect(useUiStore.getState().emptyState).toBeNull()
    })

    it('peekingEffect がフェーズ1 のデフォルト値で初期化される', () => {
      const { peekingEffect } = useUiStore.getState()
      expect(peekingEffect.voiceWaveform).toBe(true)
      expect(peekingEffect.silhouette).toBe(false)
      expect(peekingEffect.fingerShadow).toBe(false)
    })

    it('idleTimer がゼロ値で初期化される', () => {
      const { idleTimer } = useUiStore.getState()
      expect(idleTimer.lastInteractionAt).toBe(0)
      expect(idleTimer.currentHintLevel).toBe(0)
    })

    it('hint が非表示で初期化される', () => {
      const { hint } = useUiStore.getState()
      expect(hint.isVisible).toBe(false)
      expect(hint.text).toBe('')
      expect(hint.type).toBe('idle')
    })

    it('colorTone が default で初期化される', () => {
      expect(useUiStore.getState().colorTone).toBe('default')
    })

    it('frameShadow が normal で初期化される', () => {
      expect(useUiStore.getState().frameShadow).toBe('normal')
    })

    it('transitionState が idle で初期化される', () => {
      expect(useUiStore.getState().transitionState).toBe('idle')
    })

    it('offuStage が O1 で初期化される', () => {
      expect(useUiStore.getState().offuStage).toBe('O1')
    })
  })

  describe('setError', () => {
    it('エラー状態を設定できる', () => {
      useUiStore.getState().setError({
        message: 'セーブデータの読み込みに失敗しました',
        isRecoverable: true,
      })

      const { error } = useUiStore.getState()
      expect(error).not.toBeNull()
      expect(error!.message).toBe('セーブデータの読み込みに失敗しました')
      expect(error!.isRecoverable).toBe(true)
    })

    it('回復不可能なエラーを設定できる', () => {
      useUiStore.getState().setError({
        message: '致命的なエラーが発生しました',
        isRecoverable: false,
      })

      const { error } = useUiStore.getState()
      expect(error!.isRecoverable).toBe(false)
    })
  })

  describe('clearError', () => {
    it('エラー状態をクリアできる', () => {
      useUiStore.getState().setError({
        message: 'テストエラー',
        isRecoverable: true,
      })
      expect(useUiStore.getState().error).not.toBeNull()

      useUiStore.getState().clearError()

      expect(useUiStore.getState().error).toBeNull()
    })
  })

  describe('setLoading', () => {
    it('ローディング状態を true に設定できる', () => {
      useUiStore.getState().setLoading(true)
      expect(useUiStore.getState().isLoading).toBe(true)
    })

    it('ローディング状態を false に戻せる', () => {
      useUiStore.getState().setLoading(true)
      useUiStore.getState().setLoading(false)
      expect(useUiStore.getState().isLoading).toBe(false)
    })
  })

  describe('updateIdleTimer', () => {
    it('最終操作時刻を更新できる', () => {
      const now = Date.now()
      useUiStore.getState().updateIdleTimer(now)

      expect(useUiStore.getState().idleTimer.lastInteractionAt).toBe(now)
    })

    it('currentHintLevel を保持する', () => {
      useUiStore.setState({
        idleTimer: { lastInteractionAt: 100, currentHintLevel: 2 },
      })
      useUiStore.getState().updateIdleTimer(200)

      expect(useUiStore.getState().idleTimer.currentHintLevel).toBe(2)
      expect(useUiStore.getState().idleTimer.lastInteractionAt).toBe(200)
    })
  })

  describe('showHint', () => {
    it('ヒントを表示できる', () => {
      useUiStore.getState().showHint('テストヒント', 'idle')

      const { hint } = useUiStore.getState()
      expect(hint.isVisible).toBe(true)
      expect(hint.text).toBe('テストヒント')
      expect(hint.type).toBe('idle')
    })

    it('wrongAnswer タイプで表示できる', () => {
      useUiStore.getState().showHint('誤答ヒント', 'wrongAnswer')

      const { hint } = useUiStore.getState()
      expect(hint.type).toBe('wrongAnswer')
    })

    it('stuckDetection タイプで表示できる', () => {
      useUiStore.getState().showHint('詰まりヒント', 'stuckDetection')

      const { hint } = useUiStore.getState()
      expect(hint.type).toBe('stuckDetection')
    })
  })

  describe('dismissHint', () => {
    it('ヒントを非表示にできる', () => {
      useUiStore.getState().showHint('テスト', 'idle')
      useUiStore.getState().dismissHint()

      const { hint } = useUiStore.getState()
      expect(hint.isVisible).toBe(false)
      expect(hint.text).toBe('')
    })
  })

  describe('resetIdleTimer', () => {
    it('アイドルタイマーをリセットできる', () => {
      useUiStore.setState({
        idleTimer: { lastInteractionAt: 100, currentHintLevel: 2 },
        hint: { isVisible: true, text: 'ヒント', type: 'idle' },
      })

      useUiStore.getState().resetIdleTimer()

      const state = useUiStore.getState()
      expect(state.idleTimer.currentHintLevel).toBe(0)
      expect(state.idleTimer.lastInteractionAt).toBeGreaterThan(0)
      expect(state.hint.isVisible).toBe(false)
    })
  })

  describe('triggerOfu', () => {
    it('O1 ステージを設定できる', () => {
      useUiStore.setState({ offuStage: null })
      useUiStore.getState().triggerOfu('O1')
      expect(useUiStore.getState().offuStage).toBe('O1')
    })

    it('O2 ステージを設定できる', () => {
      useUiStore.setState({ offuStage: null })
      useUiStore.getState().triggerOfu('O2')
      expect(useUiStore.getState().offuStage).toBe('O2')
    })

    it('O3 ステージを設定できる', () => {
      useUiStore.setState({ offuStage: null })
      useUiStore.getState().triggerOfu('O3')
      expect(useUiStore.getState().offuStage).toBe('O3')
    })
  })

  describe('clearOfuStage', () => {
    it('offuStage を null にリセットする', () => {
      useUiStore.setState({ offuStage: 'O2' })
      useUiStore.getState().clearOfuStage()
      expect(useUiStore.getState().offuStage).toBeNull()
    })
  })

  describe('セーブ対象外の確認', () => {
    it('初期状態に戻せる（ロード時のデフォルト初期化を想定）', () => {
      // 状態を変更
      useUiStore.setState({
        isLoading: true,
        colorTone: 'lavender',
        frameShadow: 'strong',
      })

      // 初期状態で置換（ロード時の動作をシミュレート）
      useUiStore.setState({ ...initialUIState }, true)

      const state = useUiStore.getState()
      expect(state.isLoading).toBe(false)
      expect(state.colorTone).toBe('default')
      expect(state.frameShadow).toBe('normal')
    })
  })
})
