import { describe, it, expect, beforeEach } from 'vitest'
import { useGameStore, _resetLoadedScenes } from './gameStore'
import type { PhaseState } from '@common/game-types'

describe('gameStore', () => {
  beforeEach(() => {
    _resetLoadedScenes()
    useGameStore.setState(useGameStore.getInitialState(), true)
  })

  describe('初期状態', () => {
    it('phase が phase:1, subPhase:null で初期化される', () => {
      const { phase } = useGameStore.getState()
      expect(phase.phase).toBe(1)
      expect(phase.subPhase).toBeNull()
      expect(phase.isPlayerControlActive).toBe(true)
      expect(phase.currentEpisode).toBe(1)
      expect(phase.playerChoice).toBeNull()
    })

    it('progress が空配列・ゼロ値で初期化される', () => {
      const { progress } = useGameStore.getState()
      expect(progress.discoveredRecordIds).toEqual([])
      expect(progress.viewedRecordIds).toEqual([])
      expect(progress.viewedForeshadowingIds).toEqual([])
      expect(progress.autonomousStepsCompleted).toBe(0)
      expect(progress.playTimeSeconds).toBe(0)
    })

    it('investigationBoard が空配列で初期化される', () => {
      const { investigationBoard } = useGameStore.getState()
      expect(investigationBoard.factCards).toEqual([])
      expect(investigationBoard.connections).toEqual([])
      expect(investigationBoard.isReadOnly).toBe(false)
      expect(investigationBoard.canvasScrollPosition).toEqual({ x: 0, y: 0 })
    })

    it('hypotheses が空配列で初期化される', () => {
      const { hypotheses } = useGameStore.getState()
      expect(hypotheses.hypotheses).toEqual([])
      expect(hypotheses.eliminatedStack).toEqual([])
    })

    it('crossReference が null/空配列で初期化される', () => {
      const { crossReference } = useGameStore.getState()
      expect(crossReference.activeSession).toBeNull()
      expect(crossReference.completedResults).toEqual([])
    })

    it('activeRebuttal が null で初期化される', () => {
      expect(useGameStore.getState().activeRebuttal).toBeNull()
    })

    it('evaluation が null で初期化される', () => {
      expect(useGameStore.getState().evaluation).toBeNull()
    })

    it('hintMode が partner で初期化される', () => {
      expect(useGameStore.getState().hintMode).toBe('partner')
    })

    it('novel が null/0/false/空配列で初期化される', () => {
      const { novel } = useGameStore.getState()
      expect(novel.currentSceneId).toBeNull()
      expect(novel.currentLineIndex).toBe(0)
      expect(novel.isAutoMode).toBe(false)
      expect(novel.dialogueHistory).toEqual([])
    })
  })

  describe('setPhase', () => {
    it('フェーズを更新できる', () => {
      const newPhase: PhaseState = {
        phase: 2,
        subPhase: null,
        isPlayerControlActive: true,
        currentEpisode: 1,
        playerChoice: null,
      }

      useGameStore.getState().setPhase(newPhase)

      expect(useGameStore.getState().phase).toEqual(newPhase)
    })

    it('フェーズ3のサブフェーズを設定できる', () => {
      const newPhase: PhaseState = {
        phase: 3,
        subPhase: 'autonomous',
        isPlayerControlActive: false,
        currentEpisode: 5,
        playerChoice: 'refuse',
      }

      useGameStore.getState().setPhase(newPhase)

      const { phase } = useGameStore.getState()
      expect(phase.phase).toBe(3)
      expect(phase.subPhase).toBe('autonomous')
      expect(phase.isPlayerControlActive).toBe(false)
      expect(phase.playerChoice).toBe('refuse')
    })
  })

  describe('resetEpisode', () => {
    it('指定エピソードでゲーム状態をリセットできる', () => {
      // まず状態を変更
      useGameStore.getState().setPhase({
        phase: 3,
        subPhase: 'ending',
        isPlayerControlActive: true,
        currentEpisode: 1,
        playerChoice: null,
      })

      // エピソード3にリセット
      useGameStore.getState().resetEpisode(3)

      const state = useGameStore.getState()
      expect(state.phase.phase).toBe(1)
      expect(state.phase.subPhase).toBeNull()
      expect(state.phase.currentEpisode).toBe(3)
      expect(state.phase.isPlayerControlActive).toBe(true)
      expect(state.progress.discoveredRecordIds).toEqual([])
      expect(state.investigationBoard.factCards).toEqual([])
      expect(state.hypotheses.hypotheses).toEqual([])
      expect(state.crossReference.activeSession).toBeNull()
      expect(state.novel.currentSceneId).toBeNull()
      expect(state.novel.currentLineIndex).toBe(0)
      expect(state.novel.dialogueHistory).toEqual([])
      expect(state.activeRebuttal).toBeNull()
      expect(state.evaluation).toBeNull()
    })

    it('hintMode はリセットされない', () => {
      useGameStore.setState({ hintMode: 'solo' })
      useGameStore.getState().resetEpisode(2)
      // resetEpisode はhintModeを明示的にセットしないため、前の値が維持される
      expect(useGameStore.getState().hintMode).toBe('solo')
    })
  })

  describe('getState / setState によるシリアライズ互換性', () => {
    it('getState() でプレーンオブジェクトを取得できる', () => {
      const state = useGameStore.getState()
      expect(typeof state.phase).toBe('object')
      expect(typeof state.progress).toBe('object')
    })

    it('setState() で状態を丸ごと復元できる', () => {
      const savedPhase: PhaseState = {
        phase: 2,
        subPhase: null,
        isPlayerControlActive: true,
        currentEpisode: 4,
        playerChoice: null,
      }

      useGameStore.setState({ phase: savedPhase })

      expect(useGameStore.getState().phase).toEqual(savedPhase)
    })
  })
})
