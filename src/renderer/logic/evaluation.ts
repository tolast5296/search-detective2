import type { EvaluationMetrics, HintMode } from '@common/game-types'

/**
 * 探偵評価ロジック pure functions（game_design_spec.md §3.5.5）
 *
 * - calculateEvaluation: ゲーム状態から4軸評価メトリクスを算出
 * - calculateRank: 4軸★合計から総合ランクを判定
 * - extractMissedClues: 未発見レコードの伏せ字リストを生成
 */

/** 見逃した手がかり */
export interface MissedClue {
  recordId: string
  label: string
  maskedHint: string
}

/** 評価算出に必要な入力パラメータ */
export interface EvaluationInput {
  recordsViewed: number
  totalRecords: number
  correctAnswers: number
  totalAttempts: number
  searchCount: number
  baselineSearchCount: number
  freeDiscoveries: number
}

export type Rank = 'S' | 'A' | 'B' | 'C'

/**
 * 徹底度（thoroughness）★算出
 * レコード閲覧率: ~30%→★1, 31~70%→★2, 71%~→★3
 */
export function calculateThoroughness(recordsViewed: number, totalRecords: number): 1 | 2 | 3 {
  if (totalRecords <= 0) return 1
  const rate = recordsViewed / totalRecords
  if (rate >= 0.71) return 3
  if (rate >= 0.31) return 2
  return 1
}

/**
 * 推理力（reasoning）★算出
 * 正答率: ~50%→★1, 51~80%→★2, 81%~→★3
 */
export function calculateReasoning(correctAnswers: number, totalAttempts: number): 1 | 2 | 3 {
  if (totalAttempts <= 0) return 1
  const rate = correctAnswers / totalAttempts
  if (rate >= 0.81) return 3
  if (rate >= 0.51) return 2
  return 1
}

/**
 * 効率性（efficiency）★算出
 * 検索回数: 基準の1.5倍以上→★1, 基準~1.5倍→★2, 基準未満→★3
 */
export function calculateEfficiency(searchCount: number, baselineSearchCount: number): 1 | 2 | 3 {
  if (baselineSearchCount <= 0) return 2
  if (searchCount < baselineSearchCount) return 3
  if (searchCount <= baselineSearchCount * 1.5) return 2
  return 1
}

/**
 * 好奇心（curiosity）★算出
 * 自由検索・サブストーリー発見数: 0→★1, 1~2→★2, 3+→★3
 */
export function calculateCuriosity(freeDiscoveries: number): 1 | 2 | 3 {
  if (freeDiscoveries >= 3) return 3
  if (freeDiscoveries >= 1) return 2
  return 1
}

/**
 * ヒントモードに応じた効率スコアボーナスを算出する
 * none: +1段階、solo: +0.5段階（端数切り上げで★が1つ上がる可能性）
 */
export function applyHintModeBonus(baseEfficiency: 1 | 2 | 3, hintMode: HintMode): 1 | 2 | 3 {
  if (hintMode === 'none') {
    return Math.min(baseEfficiency + 1, 3) as 1 | 2 | 3
  }
  if (hintMode === 'solo' && baseEfficiency < 3) {
    return (baseEfficiency + 1) as 1 | 2 | 3
  }
  return baseEfficiency
}

/**
 * 4軸評価メトリクスを算出する
 */
export function calculateEvaluation(input: EvaluationInput): EvaluationMetrics {
  return {
    thoroughness: calculateThoroughness(input.recordsViewed, input.totalRecords),
    reasoning: calculateReasoning(input.correctAnswers, input.totalAttempts),
    efficiency: calculateEfficiency(input.searchCount, input.baselineSearchCount),
    curiosity: calculateCuriosity(input.freeDiscoveries),
    recordsViewed: input.recordsViewed,
    totalRecords: input.totalRecords,
    correctAnswers: input.correctAnswers,
    totalAttempts: input.totalAttempts,
    searchCount: input.searchCount,
    freeDiscoveries: input.freeDiscoveries,
  }
}

/**
 * 4軸★合計から総合ランクを判定する（investigation_report.md §3.1）
 * S: 12（全軸★3）, A: 9~11, B: 6~8, C: 5以下
 */
export function calculateRank(metrics: EvaluationMetrics): Rank {
  const total = metrics.thoroughness + metrics.reasoning + metrics.efficiency + metrics.curiosity
  if (total >= 12) return 'S'
  if (total >= 9) return 'A'
  if (total >= 6) return 'B'
  return 'C'
}

/**
 * 未発見レコードの伏せ字リストを生成する（investigation_report.md §4.4）
 * 伏せ字: ●の数は label の文字数に比例（最大6個）
 */
export function extractMissedClues(
  viewedRecordIds: string[],
  allRecords: Array<{ id: string; label: string }>,
): MissedClue[] {
  const viewedSet = new Set(viewedRecordIds)
  return allRecords
    .filter((r) => !viewedSet.has(r.id))
    .map((r) => ({
      recordId: r.id,
      label: r.id,
      maskedHint: '●'.repeat(Math.min(r.label.length, 6)),
    }))
}
