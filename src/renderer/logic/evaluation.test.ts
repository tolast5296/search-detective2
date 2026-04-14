import { describe, it, expect } from 'vitest'
import {
  calculateThoroughness,
  calculateReasoning,
  calculateEfficiency,
  calculateCuriosity,
  calculateEvaluation,
  calculateRank,
  extractMissedClues,
  applyHintModeBonus,
} from './evaluation'
import type { EvaluationMetrics } from '@common/game-types'

describe('calculateThoroughness', () => {
  it('閲覧率0%: ★1を返す', () => {
    expect(calculateThoroughness(0, 10)).toBe(1)
  })

  it('閲覧率30%: ★1を返す', () => {
    expect(calculateThoroughness(3, 10)).toBe(1)
  })

  it('閲覧率31%: ★2を返す', () => {
    expect(calculateThoroughness(4, 10)).toBe(2)
  })

  it('閲覧率70%: ★2を返す', () => {
    expect(calculateThoroughness(7, 10)).toBe(2)
  })

  it('閲覧率71%: ★3を返す', () => {
    expect(calculateThoroughness(8, 10)).toBe(3)
  })

  it('閲覧率100%: ★3を返す', () => {
    expect(calculateThoroughness(10, 10)).toBe(3)
  })

  it('totalRecords=0: ★1を返す', () => {
    expect(calculateThoroughness(0, 0)).toBe(1)
  })
})

describe('calculateReasoning', () => {
  it('正答率0%: ★1を返す', () => {
    expect(calculateReasoning(0, 5)).toBe(1)
  })

  it('正答率50%: ★1を返す', () => {
    expect(calculateReasoning(5, 10)).toBe(1)
  })

  it('正答率51%: ★2を返す', () => {
    expect(calculateReasoning(51, 100)).toBe(2)
  })

  it('正答率80%: ★2を返す', () => {
    expect(calculateReasoning(8, 10)).toBe(2)
  })

  it('正答率81%: ★3を返す', () => {
    expect(calculateReasoning(81, 100)).toBe(3)
  })

  it('正答率100%: ★3を返す', () => {
    expect(calculateReasoning(10, 10)).toBe(3)
  })

  it('totalAttempts=0: ★1を返す', () => {
    expect(calculateReasoning(0, 0)).toBe(1)
  })
})

describe('calculateEfficiency', () => {
  it('基準未満の検索回数: ★3を返す', () => {
    expect(calculateEfficiency(4, 10)).toBe(3)
  })

  it('基準と同数: ★2を返す', () => {
    expect(calculateEfficiency(10, 10)).toBe(2)
  })

  it('基準の1.5倍: ★2を返す', () => {
    expect(calculateEfficiency(15, 10)).toBe(2)
  })

  it('基準の1.5倍超: ★1を返す', () => {
    expect(calculateEfficiency(16, 10)).toBe(1)
  })

  it('baselineSearchCount=0: ★2を返す', () => {
    expect(calculateEfficiency(5, 0)).toBe(2)
  })
})

describe('calculateCuriosity', () => {
  it('発見数0: ★1を返す', () => {
    expect(calculateCuriosity(0)).toBe(1)
  })

  it('発見数1: ★2を返す', () => {
    expect(calculateCuriosity(1)).toBe(2)
  })

  it('発見数2: ★2を返す', () => {
    expect(calculateCuriosity(2)).toBe(2)
  })

  it('発見数3: ★3を返す', () => {
    expect(calculateCuriosity(3)).toBe(3)
  })

  it('発見数5: ★3を返す', () => {
    expect(calculateCuriosity(5)).toBe(3)
  })
})

describe('calculateEvaluation', () => {
  it('全軸最高値のメトリクスを返す', () => {
    const result = calculateEvaluation({
      recordsViewed: 10,
      totalRecords: 10,
      correctAnswers: 10,
      totalAttempts: 10,
      searchCount: 3,
      baselineSearchCount: 10,
      freeDiscoveries: 5,
    })
    expect(result.thoroughness).toBe(3)
    expect(result.reasoning).toBe(3)
    expect(result.efficiency).toBe(3)
    expect(result.curiosity).toBe(3)
  })

  it('全軸最低値のメトリクスを返す', () => {
    const result = calculateEvaluation({
      recordsViewed: 0,
      totalRecords: 10,
      correctAnswers: 0,
      totalAttempts: 10,
      searchCount: 20,
      baselineSearchCount: 10,
      freeDiscoveries: 0,
    })
    expect(result.thoroughness).toBe(1)
    expect(result.reasoning).toBe(1)
    expect(result.efficiency).toBe(1)
    expect(result.curiosity).toBe(1)
  })

  it('生データも保持する', () => {
    const result = calculateEvaluation({
      recordsViewed: 7,
      totalRecords: 10,
      correctAnswers: 8,
      totalAttempts: 10,
      searchCount: 12,
      baselineSearchCount: 10,
      freeDiscoveries: 2,
    })
    expect(result.recordsViewed).toBe(7)
    expect(result.totalRecords).toBe(10)
    expect(result.searchCount).toBe(12)
  })
})

describe('calculateRank', () => {
  const makeMetrics = (
    t: 1 | 2 | 3,
    r: 1 | 2 | 3,
    e: 1 | 2 | 3,
    c: 1 | 2 | 3,
  ): EvaluationMetrics => ({
    thoroughness: t,
    reasoning: r,
    efficiency: e,
    curiosity: c,
    recordsViewed: 0,
    totalRecords: 0,
    correctAnswers: 0,
    totalAttempts: 0,
    searchCount: 0,
    freeDiscoveries: 0,
  })

  it('全軸★3（合計12）: Sランク', () => {
    expect(calculateRank(makeMetrics(3, 3, 3, 3))).toBe('S')
  })

  it('合計11: Aランク', () => {
    expect(calculateRank(makeMetrics(3, 3, 3, 2))).toBe('A')
  })

  it('合計9: Aランク', () => {
    expect(calculateRank(makeMetrics(3, 2, 2, 2))).toBe('A')
  })

  it('合計8: Bランク', () => {
    expect(calculateRank(makeMetrics(2, 2, 2, 2))).toBe('B')
  })

  it('合計6: Bランク', () => {
    expect(calculateRank(makeMetrics(2, 2, 1, 1))).toBe('B')
  })

  it('合計5: Cランク', () => {
    expect(calculateRank(makeMetrics(2, 1, 1, 1))).toBe('C')
  })

  it('全軸★1（合計4）: Cランク', () => {
    expect(calculateRank(makeMetrics(1, 1, 1, 1))).toBe('C')
  })
})

describe('extractMissedClues', () => {
  const allRecords = [
    { id: 'R-TM1-01', label: '九十九屋商標' },
    { id: 'R-TM1-02', label: '先行商標A' },
    { id: 'R-TM1-03', label: '暖簾分け証拠' },
  ]

  it('全レコード未発見: 全件返す', () => {
    const result = extractMissedClues([], allRecords)
    expect(result).toHaveLength(3)
  })

  it('全レコード発見済み: 空配列を返す', () => {
    const result = extractMissedClues(['R-TM1-01', 'R-TM1-02', 'R-TM1-03'], allRecords)
    expect(result).toHaveLength(0)
  })

  it('一部発見済み: 未発見のみ返す', () => {
    const result = extractMissedClues(['R-TM1-01'], allRecords)
    expect(result).toHaveLength(2)
    expect(result[0].recordId).toBe('R-TM1-02')
  })

  it('伏せ字の●は最大6個', () => {
    const records = [{ id: 'R-01', label: '非常に長いレコード名称です' }]
    const result = extractMissedClues([], records)
    expect(result[0].maskedHint).toBe('●●●●●●')
  })

  it('短いラベルは文字数分の●', () => {
    const records = [{ id: 'R-01', label: 'ABC' }]
    const result = extractMissedClues([], records)
    expect(result[0].maskedHint).toBe('●●●')
  })
})

describe('applyHintModeBonus', () => {
  it('noneモード: 効率★1 → ★2にボーナス', () => {
    expect(applyHintModeBonus(1, 'none')).toBe(2)
  })

  it('noneモード: 効率★2 → ★3にボーナス', () => {
    expect(applyHintModeBonus(2, 'none')).toBe(3)
  })

  it('noneモード: 効率★3は★3のまま（上限）', () => {
    expect(applyHintModeBonus(3, 'none')).toBe(3)
  })

  it('soloモード: 効率★1 → ★2にボーナス', () => {
    expect(applyHintModeBonus(1, 'solo')).toBe(2)
  })

  it('soloモード: 効率★2 → ★3にボーナス', () => {
    expect(applyHintModeBonus(2, 'solo')).toBe(3)
  })

  it('soloモード: 効率★3は★3のまま', () => {
    expect(applyHintModeBonus(3, 'solo')).toBe(3)
  })

  it('partnerモード: ボーナスなし', () => {
    expect(applyHintModeBonus(1, 'partner')).toBe(1)
    expect(applyHintModeBonus(2, 'partner')).toBe(2)
    expect(applyHintModeBonus(3, 'partner')).toBe(3)
  })

  it('guidedモード: ボーナスなし', () => {
    expect(applyHintModeBonus(1, 'guided')).toBe(1)
    expect(applyHintModeBonus(2, 'guided')).toBe(2)
  })
})
