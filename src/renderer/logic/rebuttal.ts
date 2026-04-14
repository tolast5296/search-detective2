import type {
  RebuttalPhase,
  RebuttalEvent,
  ClaimHighlight,
  EvidenceRequirement,
  HintLevel,
  HintMode,
} from '@common/game-types'

/**
 * 反論フェーズ判定 pure functions（rebuttal_phase.md §1-§5 準拠）
 *
 * ストア読み書き・IPC・DOM操作・Math.random() 直接使用なし
 */

/**
 * 選択した矛盾箇所が正解かを判定する
 * （rebuttal_phase.md §2）
 */
export function validateContradictionSelection(
  selectedClaimId: string,
  correctClaimId: string,
): boolean {
  return selectedClaimId === correctClaimId
}

/**
 * 提示された証拠セットが正解かを判定する
 * （rebuttal_phase.md §2 — 単体/複合証拠モード対応）
 */
export function validateEvidenceSet(
  evidenceCardIds: string[],
  correctEvidenceSet: EvidenceRequirement,
): { valid: boolean; reason?: string } {
  if (evidenceCardIds.length === 0) {
    return { valid: false, reason: 'no_evidence' }
  }

  if (correctEvidenceSet.mode === 'single') {
    if (evidenceCardIds.length !== 1) {
      return { valid: false, reason: 'single_mode_requires_one' }
    }
    const isCorrect = correctEvidenceSet.requiredCardIds.includes(evidenceCardIds[0])
    return isCorrect ? { valid: true } : { valid: false, reason: 'wrong_evidence' }
  }

  // compound モード: 順序不問で組み合わせ一致を検証
  const required = new Set(correctEvidenceSet.requiredCardIds)
  const provided = new Set(evidenceCardIds)

  if (correctEvidenceSet.partialMatch) {
    // 部分一致: 提出証拠が全て正解セットに含まれていればOK
    const allValid = evidenceCardIds.every((id) => required.has(id))
    return allValid ? { valid: true } : { valid: false, reason: 'wrong_evidence' }
  }

  // 完全一致: 過不足なく一致
  if (provided.size !== required.size) {
    return { valid: false, reason: 'wrong_evidence_count' }
  }
  const exactMatch = evidenceCardIds.every((id) => required.has(id))
  return exactMatch ? { valid: true } : { valid: false, reason: 'wrong_evidence' }
}

/**
 * 誤答回数とヒントモードに応じたヒントレベルを算出する
 * （rebuttal_phase.md §4.1, §5.1 マトリクス準拠）
 *
 * | 誤答回数 | solo | partner | guided |
 * |----------|------|---------|--------|
 * | 0        | 0    | 0       | 1      |
 * | 1        | 0    | 1       | 2      |
 * | 2        | 1    | 2       | 3      |
 * | 3+       | 2    | 3       | 3      |
 */
export function calculateHintLevel(wrongCount: number, hintMode: HintMode): HintLevel {
  const matrix: Record<HintMode, HintLevel[]> = {
    none: [0, 0, 0, 0],
    solo: [0, 0, 1, 2],
    partner: [0, 1, 2, 3],
    guided: [1, 2, 3, 3],
  }

  const levels = matrix[hintMode]
  const index = Math.min(wrongCount, levels.length - 1)
  return levels[index]
}

/**
 * ヒントレベルに応じて選択可能な矛盾候補を絞り込む
 * （rebuttal_phase.md §4 — 3回誤答で正答以外disabled、4回で正答のみ残存）
 */
export function getAvailableClaimHighlights(
  claims: ClaimHighlight[],
  wrongCount: number,
  hintMode: HintMode,
): ClaimHighlight[] {
  const hintLevel = calculateHintLevel(wrongCount, hintMode)

  if (hintLevel >= 3) {
    // ヒントレベル3: 正答以外を無効化
    return claims.map((c) => ({
      ...c,
      isDisabled: !c.isCorrect,
    }))
  }

  // ヒントレベル0-2: 全候補有効
  return claims.map((c) => ({ ...c, isDisabled: false }))
}

/**
 * ステートマシンの状態遷移を判定する
 * （rebuttal_phase.md §1.4 準拠）
 *
 * idle → npc-assertion (story-trigger)
 * npc-assertion → claim-selection (text-complete)
 * claim-selection → evidence-presentation (claim-selected)
 * evidence-presentation → judging (evidence-presented)
 * judging → success-animation (correct) | wrong-feedback (wrong)
 * wrong-feedback → claim-selection (hint-confirmed)
 * success-animation → cooperative-expansion (animation-complete)
 * cooperative-expansion → ofu-trigger (text-complete)
 */
export function determineRebuttalTransition(
  currentState: RebuttalPhase,
  event: RebuttalEvent,
): RebuttalPhase {
  const transitions: Record<RebuttalPhase, Partial<Record<RebuttalEvent, RebuttalPhase>>> = {
    idle: { 'story-trigger': 'npc-assertion' },
    'npc-assertion': { 'text-complete': 'claim-selection' },
    'claim-selection': { 'claim-selected': 'evidence-presentation' },
    'evidence-presentation': { 'evidence-presented': 'judging' },
    judging: { correct: 'success-animation', wrong: 'wrong-feedback' },
    'wrong-feedback': { 'hint-confirmed': 'claim-selection' },
    'success-animation': { 'animation-complete': 'cooperative-expansion' },
    'cooperative-expansion': { 'text-complete': 'ofu-trigger' },
    'ofu-trigger': {},
  }

  return transitions[currentState]?.[event] ?? currentState
}
