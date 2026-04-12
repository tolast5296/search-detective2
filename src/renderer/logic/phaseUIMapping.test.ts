import { describe, it, expect } from 'vitest'
import { deriveUIStateFromPhase } from './phaseUIMapping'
import type { PhaseState } from '@common/game-types'

/** テスト用ヘルパー: 最小限の PhaseState を生成 */
function makePhase(overrides: Partial<PhaseState>): PhaseState {
  return {
    phase: 1,
    subPhase: null,
    isPlayerControlActive: true,
    currentEpisode: 1,
    playerChoice: null,
    ...overrides,
  }
}

describe('deriveUIStateFromPhase', () => {
  describe('state_management.md §4.3.1 マッピング表の全7パターン', () => {
    it('パターン1: phase:1 — 音声波形のみ、default、O1', () => {
      const result = deriveUIStateFromPhase(makePhase({ phase: 1 }))

      expect(result.peekingEffect).toEqual({
        voiceWaveform: true,
        silhouette: false,
        fingerShadow: false,
      })
      expect(result.colorTone).toBe('default')
      expect(result.frameShadow).toBe('normal')
      expect(result.offuStage).toBe('O1')
    })

    it('パターン2: phase:2 — 音声波形+シルエット、default、O2', () => {
      const result = deriveUIStateFromPhase(makePhase({ phase: 2 }))

      expect(result.peekingEffect).toEqual({
        voiceWaveform: true,
        silhouette: true,
        fingerShadow: false,
      })
      expect(result.colorTone).toBe('default')
      expect(result.frameShadow).toBe('normal')
      expect(result.offuStage).toBe('O2')
    })

    it('パターン3: phase:2.5 — 全演出ON、lavender、O2', () => {
      const result = deriveUIStateFromPhase(makePhase({ phase: 2.5 }))

      expect(result.peekingEffect).toEqual({
        voiceWaveform: true,
        silhouette: true,
        fingerShadow: true,
      })
      expect(result.colorTone).toBe('lavender')
      expect(result.frameShadow).toBe('normal')
      expect(result.offuStage).toBe('O2')
    })

    it('パターン4: phase:3/autonomous — 演出OFF、whiteout、strong、null', () => {
      const result = deriveUIStateFromPhase(
        makePhase({ phase: 3, subPhase: 'autonomous', isPlayerControlActive: false }),
      )

      expect(result.peekingEffect).toEqual({
        voiceWaveform: false,
        silhouette: false,
        fingerShadow: false,
      })
      expect(result.colorTone).toBe('whiteout')
      expect(result.frameShadow).toBe('strong')
      expect(result.offuStage).toBeNull()
    })

    it('パターン5: phase:3/finalSearch — 演出OFF、default、O2', () => {
      const result = deriveUIStateFromPhase(makePhase({ phase: 3, subPhase: 'finalSearch' }))

      expect(result.peekingEffect).toEqual({
        voiceWaveform: false,
        silhouette: false,
        fingerShadow: false,
      })
      expect(result.colorTone).toBe('default')
      expect(result.frameShadow).toBe('normal')
      expect(result.offuStage).toBe('O2')
    })

    it('パターン6: phase:3/ending（真エンド）— morningCream、O3', () => {
      const result = deriveUIStateFromPhase(
        makePhase({ phase: 3, subPhase: 'ending', playerChoice: 'refuse' }),
      )

      expect(result.peekingEffect).toEqual({
        voiceWaveform: false,
        silhouette: false,
        fingerShadow: false,
      })
      expect(result.colorTone).toBe('morningCream')
      expect(result.frameShadow).toBe('normal')
      expect(result.offuStage).toBe('O3')
    })

    it('パターン7: phase:3/ending（偽エンド）— eveningDusk、null', () => {
      const result = deriveUIStateFromPhase(
        makePhase({ phase: 3, subPhase: 'ending', playerChoice: 'dress' }),
      )

      expect(result.peekingEffect).toEqual({
        voiceWaveform: false,
        silhouette: false,
        fingerShadow: false,
      })
      expect(result.colorTone).toBe('eveningDusk')
      expect(result.frameShadow).toBe('normal')
      expect(result.offuStage).toBeNull()
    })
  })

  describe('第1〜4話のエンディング（playerChoice:null）', () => {
    it('playerChoice が null の場合は真エンド扱い', () => {
      const result = deriveUIStateFromPhase(
        makePhase({ phase: 3, subPhase: 'ending', playerChoice: null }),
      )

      expect(result.colorTone).toBe('morningCream')
      expect(result.offuStage).toBe('O3')
    })
  })
})
