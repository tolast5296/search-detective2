import { describe, it, expect } from 'vitest'
import type { SubStoryDef } from '@common/game-types'
import {
  checkSubStoryParticipation,
  calculateSubStoryProgress,
  getRewardText,
} from './freeInvestigation'

/* --- テスト用フィクスチャ --- */

const subStoryDefs: SubStoryDef[] = [
  {
    id: 'SS-01',
    title: 'ツクモテクノロジーズの興亡',
    participantRecordIds: ['R-TMX-01', 'R-PTX-01'],
    rewardText: 'サブストーリーSS-01完了！',
  },
  {
    id: 'SS-02',
    title: '消えた発明家',
    participantRecordIds: ['R-PTX-02', 'R-DSX-01', 'R-DSX-02'],
    rewardText: 'サブストーリーSS-02完了！',
  },
]

const rewardTexts: Record<string, string> = {
  'R-TMX-01': 'おっ、TSUKUMOの商標か。',
  'R-PTX-01': '消去法の特許？',
}

/* --- checkSubStoryParticipation --- */

describe('checkSubStoryParticipation', () => {
  it('サブストーリー参加レコードが正しく判定される', () => {
    const result = checkSubStoryParticipation('R-TMX-01', subStoryDefs)
    expect(result).not.toBeNull()
    expect(result!.id).toBe('SS-01')
  })

  it('サブストーリーに参加していないレコードは null を返す', () => {
    const result = checkSubStoryParticipation('R-UNKNOWN', subStoryDefs)
    expect(result).toBeNull()
  })

  it('空のサブストーリー定義で null を返す', () => {
    const result = checkSubStoryParticipation('R-TMX-01', [])
    expect(result).toBeNull()
  })

  it('複数のサブストーリーに参加するレコードは最初のマッチを返す', () => {
    const defs: SubStoryDef[] = [
      { id: 'SS-A', title: 'A', participantRecordIds: ['R-X'], rewardText: '' },
      { id: 'SS-B', title: 'B', participantRecordIds: ['R-X'], rewardText: '' },
    ]
    const result = checkSubStoryParticipation('R-X', defs)
    expect(result!.id).toBe('SS-A')
  })
})

/* --- calculateSubStoryProgress --- */

describe('calculateSubStoryProgress', () => {
  it('全参加レコード発見時に isComplete: true が返る', () => {
    const result = calculateSubStoryProgress(subStoryDefs[0], ['R-TMX-01', 'R-PTX-01'])
    expect(result).toEqual({ discovered: 2, total: 2, isComplete: true })
  })

  it('一部発見時に正しい発見率を返す', () => {
    const result = calculateSubStoryProgress(subStoryDefs[1], ['R-PTX-02'])
    expect(result).toEqual({ discovered: 1, total: 3, isComplete: false })
  })

  it('未発見時は discovered: 0 を返す', () => {
    const result = calculateSubStoryProgress(subStoryDefs[0], [])
    expect(result).toEqual({ discovered: 0, total: 2, isComplete: false })
  })

  it('無関係なレコードIDは発見数に含まれない', () => {
    const result = calculateSubStoryProgress(subStoryDefs[0], ['R-UNRELATED', 'R-TMX-01'])
    expect(result).toEqual({ discovered: 1, total: 2, isComplete: false })
  })
})

/* --- getRewardText --- */

describe('getRewardText', () => {
  it('登録済みレコードIDの報酬テキストを返す', () => {
    const result = getRewardText('R-TMX-01', rewardTexts)
    expect(result).toBe('おっ、TSUKUMOの商標か。')
  })

  it('未登録レコードIDで null を返す', () => {
    const result = getRewardText('R-UNKNOWN', rewardTexts)
    expect(result).toBeNull()
  })

  it('空の辞書で null を返す', () => {
    const result = getRewardText('R-TMX-01', {})
    expect(result).toBeNull()
  })
})
