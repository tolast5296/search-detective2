import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { useGameStore } from './gameStore'
import { useUiStore } from './uiStore'
import { setupSubscriptions } from './subscriptions'
import type { PhaseState } from '@common/game-types'

describe('setupSubscriptions', () => {
  let cleanup: () => void

  beforeEach(() => {
    useGameStore.setState(useGameStore.getInitialState(), true)
    useUiStore.setState(useUiStore.getInitialState(), true)
    cleanup = setupSubscriptions()
  })

  afterEach(() => {
    cleanup()
  })

  it('初期化時に fireImmediately で uiStore が連動更新される', () => {
    const ui = useUiStore.getState()
    // phase:1 初期状態 → voiceWaveform:true, colorTone:default, offuStage:O1
    expect(ui.peekingEffect.voiceWaveform).toBe(true)
    expect(ui.peekingEffect.silhouette).toBe(false)
    expect(ui.colorTone).toBe('default')
    expect(ui.offuStage).toBe('O1')
  })

  it('gameStore.phase 変更時に uiStore が連動更新される', () => {
    const newPhase: PhaseState = {
      phase: 2,
      subPhase: null,
      isPlayerControlActive: true,
      currentEpisode: 1,
      playerChoice: null,
    }
    useGameStore.getState().setPhase(newPhase)

    const ui = useUiStore.getState()
    expect(ui.peekingEffect.voiceWaveform).toBe(true)
    expect(ui.peekingEffect.silhouette).toBe(true)
    expect(ui.colorTone).toBe('default')
    expect(ui.offuStage).toBe('O2')
  })

  it('phase:3/autonomous でフレーム影が strong になる', () => {
    useGameStore.getState().setPhase({
      phase: 3,
      subPhase: 'autonomous',
      isPlayerControlActive: false,
      currentEpisode: 5,
      playerChoice: 'refuse',
    })

    const ui = useUiStore.getState()
    expect(ui.colorTone).toBe('whiteout')
    expect(ui.frameShadow).toBe('strong')
    expect(ui.offuStage).toBeNull()
  })

  it('phase:3/ending（真エンド）で morningCream になる', () => {
    useGameStore.getState().setPhase({
      phase: 3,
      subPhase: 'ending',
      isPlayerControlActive: true,
      currentEpisode: 5,
      playerChoice: 'refuse',
    })

    const ui = useUiStore.getState()
    expect(ui.colorTone).toBe('morningCream')
    expect(ui.offuStage).toBe('O3')
  })

  it('クリーンアップ後はフェーズ変更が uiStore に反映されない', () => {
    cleanup()

    useGameStore.getState().setPhase({
      phase: 2.5,
      subPhase: null,
      isPlayerControlActive: true,
      currentEpisode: 5,
      playerChoice: null,
    })

    const ui = useUiStore.getState()
    // cleanup済みなので、fireImmediately で設定されたphase:1の値が残る
    expect(ui.colorTone).toBe('default')
    expect(ui.offuStage).toBe('O1')

    // afterEach の二重 cleanup を防ぐためダミーを設定
    cleanup = () => {}
  })
})
