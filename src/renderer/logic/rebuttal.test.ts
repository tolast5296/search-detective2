import { describe, it, expect } from 'vitest'
import type {
  ClaimHighlight,
  EvidenceRequirement,
  HintMode,
  RebuttalPhase,
  RebuttalEvent,
} from '@common/game-types'
import {
  validateContradictionSelection,
  validateEvidenceSet,
  calculateHintLevel,
  getAvailableClaimHighlights,
  determineRebuttalTransition,
} from './rebuttal'

/* --- テスト用フィクスチャ --- */

function createClaim(overrides?: Partial<ClaimHighlight>): ClaimHighlight {
  return {
    id: 'claim-1',
    text: '矛盾テキスト',
    isCorrect: false,
    isDisabled: false,
    ...overrides,
  }
}

const ep1Claims: ClaimHighlight[] = [
  createClaim({ id: 'claim-a', text: '商標は自分の店用', isCorrect: false }),
  createClaim({ id: 'claim-b', text: '乗っ取り目的', isCorrect: false }),
  createClaim({ id: 'claim-c', text: '暖簾分けだから問題ない', isCorrect: true }),
  createClaim({ id: 'claim-d', text: '偶然の一致', isCorrect: false }),
]

const singleEvidence: EvidenceRequirement = {
  mode: 'single',
  requiredCardIds: ['fc-goods-list'],
}

const compoundEvidence: EvidenceRequirement = {
  mode: 'compound',
  requiredCardIds: ['fc-timeline', 'fc-witness', 'fc-document'],
}

/* --- validateContradictionSelection --- */

describe('validateContradictionSelection', () => {
  it('正答の矛盾箇所を選択した場合 true を返す', () => {
    expect(validateContradictionSelection('claim-c', 'claim-c')).toBe(true)
  })

  it('誤った矛盾箇所を選択した場合 false を返す', () => {
    expect(validateContradictionSelection('claim-a', 'claim-c')).toBe(false)
  })

  it('空文字の場合 false を返す', () => {
    expect(validateContradictionSelection('', 'claim-c')).toBe(false)
  })
})

/* --- validateEvidenceSet --- */

describe('validateEvidenceSet', () => {
  describe('単体モード', () => {
    it('正しい証拠1枚で valid: true を返す', () => {
      const result = validateEvidenceSet(['fc-goods-list'], singleEvidence)
      expect(result).toEqual({ valid: true })
    })

    it('誤った証拠で valid: false を返す', () => {
      const result = validateEvidenceSet(['fc-wrong'], singleEvidence)
      expect(result).toEqual({ valid: false, reason: 'wrong_evidence' })
    })

    it('2枚提出で valid: false を返す（単体モード）', () => {
      const result = validateEvidenceSet(['fc-goods-list', 'fc-extra'], singleEvidence)
      expect(result).toEqual({ valid: false, reason: 'single_mode_requires_one' })
    })

    it('0枚提出で valid: false を返す', () => {
      const result = validateEvidenceSet([], singleEvidence)
      expect(result).toEqual({ valid: false, reason: 'no_evidence' })
    })
  })

  describe('複合証拠モード', () => {
    it('正しい証拠セット（順序不問）で valid: true を返す', () => {
      const result = validateEvidenceSet(
        ['fc-document', 'fc-timeline', 'fc-witness'],
        compoundEvidence,
      )
      expect(result).toEqual({ valid: true })
    })

    it('不足する証拠セットで valid: false を返す', () => {
      const result = validateEvidenceSet(['fc-timeline', 'fc-witness'], compoundEvidence)
      expect(result).toEqual({ valid: false, reason: 'wrong_evidence_count' })
    })

    it('過剰な証拠セットで valid: false を返す', () => {
      const result = validateEvidenceSet(
        ['fc-timeline', 'fc-witness', 'fc-document', 'fc-extra'],
        compoundEvidence,
      )
      expect(result).toEqual({ valid: false, reason: 'wrong_evidence_count' })
    })

    it('誤った証拠を含むセットで valid: false を返す', () => {
      const result = validateEvidenceSet(
        ['fc-timeline', 'fc-witness', 'fc-wrong'],
        compoundEvidence,
      )
      expect(result).toEqual({ valid: false, reason: 'wrong_evidence' })
    })

    it('partialMatch: true で部分一致が許可される', () => {
      const partial: EvidenceRequirement = { ...compoundEvidence, partialMatch: true }
      const result = validateEvidenceSet(['fc-timeline', 'fc-witness'], partial)
      expect(result).toEqual({ valid: true })
    })

    it('partialMatch: true でも誤った証拠は拒否される', () => {
      const partial: EvidenceRequirement = { ...compoundEvidence, partialMatch: true }
      const result = validateEvidenceSet(['fc-timeline', 'fc-wrong'], partial)
      expect(result).toEqual({ valid: false, reason: 'wrong_evidence' })
    })
  })
})

/* --- calculateHintLevel --- */

describe('calculateHintLevel', () => {
  const modes: HintMode[] = ['solo', 'partner', 'guided']
  const expected: Record<HintMode, number[]> = {
    solo: [0, 0, 1, 2],
    partner: [0, 1, 2, 3],
    guided: [1, 2, 3, 3],
  }

  for (const mode of modes) {
    describe(`${mode} モード`, () => {
      for (let wrongCount = 0; wrongCount <= 3; wrongCount++) {
        it(`誤答${wrongCount}回 → レベル${expected[mode][wrongCount]}`, () => {
          expect(calculateHintLevel(wrongCount, mode)).toBe(expected[mode][wrongCount])
        })
      }
    })
  }

  it('4回以上の誤答はレベル上限でキャップされる', () => {
    expect(calculateHintLevel(5, 'partner')).toBe(3)
    expect(calculateHintLevel(10, 'solo')).toBe(2)
    expect(calculateHintLevel(100, 'guided')).toBe(3)
  })
})

/* --- getAvailableClaimHighlights --- */

describe('getAvailableClaimHighlights', () => {
  it('0回誤答: 全候補が有効', () => {
    const result = getAvailableClaimHighlights(ep1Claims, 0, 'partner')
    expect(result.every((c) => !c.isDisabled)).toBe(true)
  })

  it('1回誤答（partner）: 全候補が有効（レベル1）', () => {
    const result = getAvailableClaimHighlights(ep1Claims, 1, 'partner')
    expect(result.every((c) => !c.isDisabled)).toBe(true)
  })

  it('2回誤答（partner）: 全候補が有効（レベル2）', () => {
    const result = getAvailableClaimHighlights(ep1Claims, 2, 'partner')
    expect(result.every((c) => !c.isDisabled)).toBe(true)
  })

  it('3回誤答（partner）: 正答以外がdisabled（レベル3）', () => {
    const result = getAvailableClaimHighlights(ep1Claims, 3, 'partner')
    const correctClaims = result.filter((c) => c.isCorrect)
    const incorrectClaims = result.filter((c) => !c.isCorrect)
    expect(correctClaims.every((c) => !c.isDisabled)).toBe(true)
    expect(incorrectClaims.every((c) => c.isDisabled)).toBe(true)
  })

  it('4回誤答（partner）: 正答以外がdisabled（レベル3キャップ）', () => {
    const result = getAvailableClaimHighlights(ep1Claims, 4, 'partner')
    const correctClaims = result.filter((c) => c.isCorrect)
    const incorrectClaims = result.filter((c) => !c.isCorrect)
    expect(correctClaims.every((c) => !c.isDisabled)).toBe(true)
    expect(incorrectClaims.every((c) => c.isDisabled)).toBe(true)
  })

  it('guided モード: 2回誤答でレベル3 → 正答以外disabled', () => {
    const result = getAvailableClaimHighlights(ep1Claims, 2, 'guided')
    const incorrectClaims = result.filter((c) => !c.isCorrect)
    expect(incorrectClaims.every((c) => c.isDisabled)).toBe(true)
  })

  it('solo モード: 3回誤答でもレベル2 → 全候補有効', () => {
    const result = getAvailableClaimHighlights(ep1Claims, 3, 'solo')
    expect(result.every((c) => !c.isDisabled)).toBe(true)
  })
})

/* --- determineRebuttalTransition --- */

describe('determineRebuttalTransition', () => {
  const validTransitions: [RebuttalPhase, RebuttalEvent, RebuttalPhase][] = [
    ['idle', 'story-trigger', 'npc-assertion'],
    ['npc-assertion', 'text-complete', 'claim-selection'],
    ['claim-selection', 'claim-selected', 'evidence-presentation'],
    ['evidence-presentation', 'evidence-presented', 'judging'],
    ['judging', 'correct', 'success-animation'],
    ['judging', 'wrong', 'wrong-feedback'],
    ['wrong-feedback', 'hint-confirmed', 'claim-selection'],
    ['success-animation', 'animation-complete', 'cooperative-expansion'],
    ['cooperative-expansion', 'text-complete', 'ofu-trigger'],
  ]

  for (const [from, event, to] of validTransitions) {
    it(`${from} + ${event} → ${to}`, () => {
      expect(determineRebuttalTransition(from, event)).toBe(to)
    })
  }

  it('無効なイベントでは状態が変わらない', () => {
    expect(determineRebuttalTransition('idle', 'correct')).toBe('idle')
    expect(determineRebuttalTransition('claim-selection', 'wrong')).toBe('claim-selection')
    expect(determineRebuttalTransition('ofu-trigger', 'story-trigger')).toBe('ofu-trigger')
  })

  it('ofu-trigger は終端状態（全イベントで遷移しない）', () => {
    const events: RebuttalEvent[] = [
      'story-trigger',
      'text-complete',
      'claim-selected',
      'evidence-presented',
      'correct',
      'wrong',
      'hint-confirmed',
      'animation-complete',
    ]
    for (const event of events) {
      expect(determineRebuttalTransition('ofu-trigger', event)).toBe('ofu-trigger')
    }
  })

  describe('第1話シナリオ再現（単体証拠、一点突破）', () => {
    it('正解ルート: idle → ... → ofu-trigger', () => {
      let phase: RebuttalPhase = 'idle'
      phase = determineRebuttalTransition(phase, 'story-trigger')
      expect(phase).toBe('npc-assertion')
      phase = determineRebuttalTransition(phase, 'text-complete')
      expect(phase).toBe('claim-selection')
      phase = determineRebuttalTransition(phase, 'claim-selected')
      expect(phase).toBe('evidence-presentation')
      phase = determineRebuttalTransition(phase, 'evidence-presented')
      expect(phase).toBe('judging')
      phase = determineRebuttalTransition(phase, 'correct')
      expect(phase).toBe('success-animation')
      phase = determineRebuttalTransition(phase, 'animation-complete')
      expect(phase).toBe('cooperative-expansion')
      phase = determineRebuttalTransition(phase, 'text-complete')
      expect(phase).toBe('ofu-trigger')
    })

    it('誤答→リトライルート', () => {
      let phase: RebuttalPhase = 'judging'
      phase = determineRebuttalTransition(phase, 'wrong')
      expect(phase).toBe('wrong-feedback')
      phase = determineRebuttalTransition(phase, 'hint-confirmed')
      expect(phase).toBe('claim-selection')
      // 再選択→再提出
      phase = determineRebuttalTransition(phase, 'claim-selected')
      expect(phase).toBe('evidence-presentation')
      phase = determineRebuttalTransition(phase, 'evidence-presented')
      expect(phase).toBe('judging')
      phase = determineRebuttalTransition(phase, 'correct')
      expect(phase).toBe('success-animation')
    })
  })
})
