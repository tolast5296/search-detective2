import { describe, it, expect } from 'vitest'
import type { FactCard, HypothesisCard, EliminationPairing } from '@common/game-types'
import {
  validateElimination,
  checkLockRelease,
  calculateSurvivingScale,
  isTruthConfirmed,
} from './hypothesisElimination'

/* --- テスト用フィクスチャ --- */

function createFactCard(overrides?: Partial<FactCard>): FactCard {
  return {
    id: 'fc-1',
    category: 'claim',
    value: '指定商品: 和菓子3倍量',
    sourceRecordId: 'R-TM1-02',
    sourceField: 'goodsList',
    position: { x: 0, y: 0 },
    isSelected: false,
    ...overrides,
  }
}

function createHypothesis(overrides?: Partial<HypothesisCard>): HypothesisCard {
  return {
    id: 'h-1',
    episodeId: 1,
    text: '自分の店のための手続き',
    status: 'candidate',
    ...overrides,
  }
}

const ep1Pairings: EliminationPairing[] = [
  { factCardRecordId: 'R-TM1-02', factCardField: 'goodsList', hypothesisId: 'h-1' },
  { factCardRecordId: 'R-TM1-03', factCardField: 'filingGap', hypothesisId: 'h-2' },
]

/* --- validateElimination --- */

describe('validateElimination', () => {
  it('正しいペアリングで valid: true を返す', () => {
    const factCard = createFactCard()
    const hypothesis = createHypothesis()
    const result = validateElimination(factCard, hypothesis, ep1Pairings)
    expect(result).toEqual({ valid: true })
  })

  it('誤ったペアリングで valid: false, reason: wrong_pairing を返す', () => {
    const factCard = createFactCard({ sourceRecordId: 'R-TM1-99', sourceField: 'unknown' })
    const hypothesis = createHypothesis()
    const result = validateElimination(factCard, hypothesis, ep1Pairings)
    expect(result).toEqual({ valid: false, reason: 'wrong_pairing' })
  })

  it('正しいrecordIdでもfieldが異なればwrong_pairingを返す', () => {
    const factCard = createFactCard({ sourceField: 'wrongField' })
    const hypothesis = createHypothesis()
    const result = validateElimination(factCard, hypothesis, ep1Pairings)
    expect(result).toEqual({ valid: false, reason: 'wrong_pairing' })
  })

  it('locked 仮説に対して valid: false, reason: locked を返す', () => {
    const factCard = createFactCard()
    const hypothesis = createHypothesis({ status: 'locked' })
    const result = validateElimination(factCard, hypothesis, ep1Pairings)
    expect(result).toEqual({ valid: false, reason: 'locked' })
  })

  it('eliminated 仮説に対して valid: false, reason: already_eliminated を返す', () => {
    const factCard = createFactCard()
    const hypothesis = createHypothesis({ status: 'eliminated' })
    const result = validateElimination(factCard, hypothesis, ep1Pairings)
    expect(result).toEqual({ valid: false, reason: 'already_eliminated' })
  })
})

/* --- checkLockRelease --- */

describe('checkLockRelease', () => {
  it('全条件充足時に true を返す', () => {
    const hypothesis = createHypothesis({
      id: 'h-3',
      status: 'locked',
      unlockCondition: { requiredEvidenceIds: ['ev-gap', 'ev-filing'] },
    })
    const result = checkLockRelease(hypothesis, ['ev-gap', 'ev-filing', 'ev-other'])
    expect(result).toBe(true)
  })

  it('部分充足時に false を返す', () => {
    const hypothesis = createHypothesis({
      id: 'h-3',
      status: 'locked',
      unlockCondition: { requiredEvidenceIds: ['ev-gap', 'ev-filing'] },
    })
    const result = checkLockRelease(hypothesis, ['ev-gap'])
    expect(result).toBe(false)
  })

  it('unlockConditionがない場合に false を返す', () => {
    const hypothesis = createHypothesis({ status: 'locked' })
    const result = checkLockRelease(hypothesis, ['ev-gap'])
    expect(result).toBe(false)
  })

  it('locked以外の仮説には false を返す', () => {
    const hypothesis = createHypothesis({
      status: 'candidate',
      unlockCondition: { requiredEvidenceIds: ['ev-gap'] },
    })
    const result = checkLockRelease(hypothesis, ['ev-gap'])
    expect(result).toBe(false)
  })
})

/* --- calculateSurvivingScale --- */

describe('calculateSurvivingScale', () => {
  it('全数 → 1.0', () => {
    expect(calculateSurvivingScale(3, 3)).toBe(1.0)
  })

  it('N-1 → 1.0', () => {
    expect(calculateSurvivingScale(3, 2)).toBe(1.0)
  })

  it('2枚 → 1.05（4枚中2枚残存）', () => {
    expect(calculateSurvivingScale(4, 2)).toBe(1.05)
  })

  it('1枚 → 1.15', () => {
    expect(calculateSurvivingScale(3, 1)).toBe(1.15)
  })

  it('totalCount=1 → 1.0（初期状態）', () => {
    expect(calculateSurvivingScale(1, 1)).toBe(1.0)
  })
})

/* --- isTruthConfirmed --- */

describe('isTruthConfirmed', () => {
  it('最後の1枚が残った場合に confirmed: true を返す', () => {
    const hypotheses: HypothesisCard[] = [
      createHypothesis({ id: 'h-1', status: 'eliminated' }),
      createHypothesis({ id: 'h-2', status: 'eliminated' }),
      createHypothesis({ id: 'h-3', text: '暖簾分け', status: 'candidate' }),
    ]
    const result = isTruthConfirmed(hypotheses)
    expect(result.confirmed).toBe(true)
    expect(result.truthHypothesis?.id).toBe('h-3')
  })

  it('ロック仮説が残っている場合は confirmed: false を返す', () => {
    const hypotheses: HypothesisCard[] = [
      createHypothesis({ id: 'h-1', status: 'eliminated' }),
      createHypothesis({ id: 'h-2', status: 'candidate' }),
      createHypothesis({ id: 'h-3', status: 'locked' }),
    ]
    const result = isTruthConfirmed(hypotheses)
    expect(result.confirmed).toBe(false)
  })

  it('複数のcandidate仮説が残っている場合は confirmed: false を返す', () => {
    const hypotheses: HypothesisCard[] = [
      createHypothesis({ id: 'h-1', status: 'candidate' }),
      createHypothesis({ id: 'h-2', status: 'candidate' }),
      createHypothesis({ id: 'h-3', status: 'eliminated' }),
    ]
    const result = isTruthConfirmed(hypotheses)
    expect(result.confirmed).toBe(false)
  })

  it('全てcandidateの場合は confirmed: false を返す（消去が1つもない）', () => {
    const hypotheses: HypothesisCard[] = [
      createHypothesis({ id: 'h-1', status: 'candidate' }),
      createHypothesis({ id: 'h-2', status: 'candidate' }),
      createHypothesis({ id: 'h-3', status: 'candidate' }),
    ]
    const result = isTruthConfirmed(hypotheses)
    expect(result.confirmed).toBe(false)
  })

  describe('第1話シナリオ再現', () => {
    it('①②消去 → ③暖簾分け確定', () => {
      const hypotheses: HypothesisCard[] = [
        createHypothesis({
          id: 'h-1',
          text: '自分の店のための手続き',
          status: 'eliminated',
          eliminatedByCardId: 'fc-goods',
        }),
        createHypothesis({
          id: 'h-2',
          text: '計画的な乗っ取り',
          status: 'eliminated',
          eliminatedByCardId: 'fc-gap',
        }),
        createHypothesis({
          id: 'h-3',
          text: '暖簾分け',
          status: 'candidate',
        }),
      ]
      const result = isTruthConfirmed(hypotheses)
      expect(result.confirmed).toBe(true)
      expect(result.truthHypothesis?.text).toBe('暖簾分け')
    })
  })
})
