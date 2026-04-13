import { describe, it, expect } from 'vitest'
import type { EpisodeUnlockProgress } from '@common/game-types'
import {
  getUnlockedEpisodes,
  isEpisodeCompleted,
  unlockNextEpisode,
  DEFAULT_UNLOCK_PROGRESS,
} from './episodeProgress'

/** テスト用ヘルパー: 進捗フィクスチャ */
function makeProgress(overrides?: Partial<EpisodeUnlockProgress>): EpisodeUnlockProgress {
  return {
    unlockedEpisodes: [1],
    completedEpisodes: [],
    ...overrides,
  }
}

describe('getUnlockedEpisodes', () => {
  it('解放済みエピソード番号を昇順で返す', () => {
    const progress = makeProgress({ unlockedEpisodes: [3, 1, 2] })
    expect(getUnlockedEpisodes(progress)).toEqual([1, 2, 3])
  })

  it('デフォルト進捗で第1話のみ返す', () => {
    expect(getUnlockedEpisodes(DEFAULT_UNLOCK_PROGRESS)).toEqual([1])
  })

  it('元の配列を変更しない', () => {
    const original = [3, 1, 2]
    const progress = makeProgress({ unlockedEpisodes: original })
    getUnlockedEpisodes(progress)
    expect(original).toEqual([3, 1, 2])
  })
})

describe('isEpisodeCompleted', () => {
  it('クリア済みエピソードに対して true を返す', () => {
    const progress = makeProgress({ completedEpisodes: [1, 2] })
    expect(isEpisodeCompleted(progress, 1)).toBe(true)
    expect(isEpisodeCompleted(progress, 2)).toBe(true)
  })

  it('未クリアのエピソードに対して false を返す', () => {
    const progress = makeProgress({ completedEpisodes: [1] })
    expect(isEpisodeCompleted(progress, 2)).toBe(false)
  })

  it('デフォルト進捗では全エピソード未クリア', () => {
    expect(isEpisodeCompleted(DEFAULT_UNLOCK_PROGRESS, 1)).toBe(false)
  })
})

describe('unlockNextEpisode', () => {
  it('エピソード1クリア後にエピソード2が解放される', () => {
    const progress = makeProgress()
    const result = unlockNextEpisode(progress, 1)
    expect(result.completedEpisodes).toContain(1)
    expect(result.unlockedEpisodes).toContain(2)
  })

  it('エピソード4クリア後にエピソード5が解放される', () => {
    const progress = makeProgress({
      unlockedEpisodes: [1, 2, 3, 4],
      completedEpisodes: [1, 2, 3],
    })
    const result = unlockNextEpisode(progress, 4)
    expect(result.completedEpisodes).toContain(4)
    expect(result.unlockedEpisodes).toContain(5)
  })

  it('エピソード5クリア後はエピソード6を解放しない（上限）', () => {
    const progress = makeProgress({
      unlockedEpisodes: [1, 2, 3, 4, 5],
      completedEpisodes: [1, 2, 3, 4],
    })
    const result = unlockNextEpisode(progress, 5)
    expect(result.completedEpisodes).toContain(5)
    expect(result.unlockedEpisodes).toHaveLength(5)
    expect(result.unlockedEpisodes).not.toContain(6)
  })

  it('既にクリア済みのエピソードを再クリアしても重複しない', () => {
    const progress = makeProgress({
      unlockedEpisodes: [1, 2],
      completedEpisodes: [1],
    })
    const result = unlockNextEpisode(progress, 1)
    expect(result.completedEpisodes.filter((e) => e === 1)).toHaveLength(1)
    expect(result.unlockedEpisodes.filter((e) => e === 2)).toHaveLength(1)
  })

  it('元の進捗オブジェクトを変更しない', () => {
    const progress = makeProgress()
    const originalUnlocked = [...progress.unlockedEpisodes]
    const originalCompleted = [...progress.completedEpisodes]
    unlockNextEpisode(progress, 1)
    expect(progress.unlockedEpisodes).toEqual(originalUnlocked)
    expect(progress.completedEpisodes).toEqual(originalCompleted)
  })

  it('bestRanks を保持する', () => {
    const progress = makeProgress({ bestRanks: { 1: 'S' } })
    const result = unlockNextEpisode(progress, 1)
    expect(result.bestRanks).toEqual({ 1: 'S' })
  })

  it('永続化ファイルが存在しない場合のデフォルト値からの解放', () => {
    const result = unlockNextEpisode(DEFAULT_UNLOCK_PROGRESS, 1)
    expect(result.unlockedEpisodes).toEqual([1, 2])
    expect(result.completedEpisodes).toEqual([1])
  })
})
