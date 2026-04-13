import type { FactCard, HypothesisCard, EliminationPairing } from '@common/game-types'

/**
 * 仮説消去判定 pure functions（hypothesis_panel.md §2-§6 準拠）
 *
 * ストア読み書き・IPC・DOM操作・Math.random() 直接使用なし
 */

/**
 * 事実カードと仮説の組み合わせが正しい消去ペアかを判定する
 * （hypothesis_panel.md §3.1, data_flow.md §5）
 */
export function validateElimination(
  factCard: FactCard,
  hypothesis: HypothesisCard,
  correctPairings: EliminationPairing[],
): { valid: boolean; reason?: string } {
  if (hypothesis.status === 'locked') {
    return { valid: false, reason: 'locked' }
  }
  if (hypothesis.status === 'eliminated') {
    return { valid: false, reason: 'already_eliminated' }
  }

  const isCorrectPairing = correctPairings.some(
    (pairing) =>
      pairing.hypothesisId === hypothesis.id &&
      pairing.factCardRecordId === factCard.sourceRecordId &&
      pairing.factCardField === factCard.sourceField,
  )

  if (!isCorrectPairing) {
    return { valid: false, reason: 'wrong_pairing' }
  }

  return { valid: true }
}

/**
 * ロック仮説の解放条件を検証する
 * （hypothesis_panel.md §4.2-§4.3）
 */
export function checkLockRelease(
  hypothesis: HypothesisCard,
  discoveredEvidence: string[],
): boolean {
  if (hypothesis.status !== 'locked') return false
  if (!hypothesis.unlockCondition) return false

  return hypothesis.unlockCondition.requiredEvidenceIds.every((id) =>
    discoveredEvidence.includes(id),
  )
}

/**
 * 残存カード数に応じたスケール値を返す
 * （hypothesis_panel.md §5.1）
 *
 * | 残存数 | スケール |
 * |--------|----------|
 * | 全数   | 1.0      |
 * | N-1    | 1.0      |
 * | 2枚    | 1.05     |
 * | 1枚    | 1.15     |
 */
export function calculateSurvivingScale(totalCount: number, remainingCount: number): number {
  if (totalCount <= 1 || remainingCount >= totalCount - 1) return 1.0
  if (remainingCount === 2) return 1.05
  if (remainingCount === 1) return 1.15
  return 1.0
}

/**
 * 全他仮説消去済みで残存1枚の場合に真相確定を判定する
 * （hypothesis_panel.md §5.2）
 */
export function isTruthConfirmed(hypotheses: HypothesisCard[]): {
  confirmed: boolean
  truthHypothesis?: HypothesisCard
} {
  const candidates = hypotheses.filter((h) => h.status === 'candidate')
  const eliminated = hypotheses.filter((h) => h.status === 'eliminated')
  const locked = hypotheses.filter((h) => h.status === 'locked')

  if (candidates.length === 1 && eliminated.length >= 1 && locked.length === 0) {
    return { confirmed: true, truthHypothesis: candidates[0] }
  }

  return { confirmed: false }
}
