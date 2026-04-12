import { describe, it, expect } from 'vitest'
import { canSave } from './saveControl'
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

describe('canSave', () => {
  describe('state_management.md §4.1.2 セーブ可否マトリクス', () => {
    it('phase:1 — セーブ可', () => {
      expect(canSave(makePhase({ phase: 1 }))).toBe(true)
    })

    it('phase:2 — セーブ可', () => {
      expect(canSave(makePhase({ phase: 2 }))).toBe(true)
    })

    it('phase:2.5 — セーブ可', () => {
      expect(canSave(makePhase({ phase: 2.5 }))).toBe(true)
    })

    it('phase:3/autonomous — セーブ不可', () => {
      expect(canSave(makePhase({ phase: 3, subPhase: 'autonomous' }))).toBe(false)
    })

    it('phase:3/finalSearch — セーブ可', () => {
      expect(canSave(makePhase({ phase: 3, subPhase: 'finalSearch' }))).toBe(true)
    })

    it('phase:3/ending — セーブ不可', () => {
      expect(canSave(makePhase({ phase: 3, subPhase: 'ending' }))).toBe(false)
    })
  })
})
