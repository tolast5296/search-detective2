import type { HintMode, EpisodeProgressState } from '@common/game-types'
import type { SearchHint } from '@common/ipc-types'
import type { HintContext, StuckThreshold, HintLevel } from '@common/types/hint'

/**
 * ヒント段階システム pure functions（game_design_spec.md §3.5.7）
 *
 * - determineHintLevel: 無操作時間とモードに基づくヒントレベル算出
 * - selectHintText: エピソードデータからヒントテキスト選択
 * - detectStuck: プレイヤーの進捗停滞検知
 */

/** 相棒モード閾値（秒） */
const PARTNER_LEVEL1_THRESHOLD = 30
const PARTNER_LEVEL2_THRESHOLD = 60

/** 指導モード閾値（秒） */
const GUIDED_LEVEL2_THRESHOLD = 15

/**
 * 無操作時間とヒントモードに応じたヒントレベルを算出する
 * （game_design_spec.md §3.5.7, rebuttal_phase.md §5）
 *
 * @param idleSeconds 最終操作からの経過秒数
 * @param hintMode ヒントモード
 * @returns ヒントレベル 0-3
 */
export function determineHintLevel(idleSeconds: number, hintMode: HintMode): HintLevel {
  if (idleSeconds < 0) return 0

  switch (hintMode) {
    case 'none':
      return 0

    case 'solo':
      if (idleSeconds >= PARTNER_LEVEL1_THRESHOLD) return 1
      return 0

    case 'partner':
      if (idleSeconds >= PARTNER_LEVEL2_THRESHOLD) return 2
      if (idleSeconds >= PARTNER_LEVEL1_THRESHOLD) return 1
      return 0

    case 'guided':
      if (idleSeconds >= GUIDED_LEVEL2_THRESHOLD) return 2
      return 0
  }
}

/**
 * ヒントレベル・種別・エピソードデータ・現在のゲーム状態に基づいてヒントテキストを選択する
 * （game_design_spec.md §3.5.7）
 *
 * @param hintLevel ヒントレベル（0はヒントなし）
 * @param hintType ヒント種別
 * @param episodeHints エピソードJSONから読み込んだヒント配列
 * @param context 現在のゲーム状態コンテキスト
 * @param randomValue 0-1のランダム値（バリエーション選択用、pure function化のため引数で受け取る）
 * @returns ヒントテキスト。該当なしの場合は空文字列
 */
export function selectHintText(
  hintLevel: HintLevel,
  hintType: 'idle' | 'wrongAnswer' | 'stuckDetection',
  episodeHints: SearchHint[],
  context: HintContext,
  randomValue: number = 0,
): string {
  if (hintLevel === 0) return ''

  const phaseNumber = context.currentPhase.phase
  const phaseHints = episodeHints.filter((h) => h.phase === phaseNumber)

  if (phaseHints.length === 0) return ''

  const filteredByType = phaseHints.filter((h) => h.triggerId.includes(hintType))

  const candidates = filteredByType.length > 0 ? filteredByType : phaseHints

  const levelFiltered = candidates.filter((h) => h.triggerId.includes(`level-${hintLevel}`))

  const finalCandidates = levelFiltered.length > 0 ? levelFiltered : candidates

  const index = Math.min(
    Math.floor(randomValue * finalCandidates.length),
    finalCandidates.length - 1,
  )

  return finalCandidates[index]?.hintText ?? ''
}

/**
 * プレイヤーの進捗停滞を検知する
 * （game_design_spec.md §3.5.7）
 *
 * @param progress 現在のエピソード進捗
 * @param elapsedTime 経過時間（秒）
 * @param thresholds 詰まり検知閾値
 * @returns 停滞が検知された場合 true
 */
export function detectStuck(
  progress: EpisodeProgressState,
  elapsedTime: number,
  thresholds: StuckThreshold,
): boolean {
  if (elapsedTime < thresholds.minElapsedSeconds) return false

  const progressCount = progress.discoveredRecordIds.length
  return progressCount < thresholds.minProgressDelta
}

/**
 * ヒントモードに基づいてヒントテキストをフィルタリングして返す
 * （game_design_spec.md §3.5.7 Extended: 3モード選択）
 *
 * @param hintMode ヒントモード
 * @param hintLevel 算出済みヒントレベル
 * @param hintType ヒント種別
 * @param episodeHints エピソードJSONから読み込んだヒント配列
 * @param context 現在のゲーム状態コンテキスト
 * @param randomValue 0-1のランダム値
 * @returns ヒントテキスト。表示不要の場合は null
 */
export function getHintForState(
  hintMode: HintMode,
  hintLevel: HintLevel,
  hintType: 'idle' | 'wrongAnswer' | 'stuckDetection',
  episodeHints: SearchHint[],
  context: HintContext,
  randomValue: number = 0,
): string | null {
  if (hintMode === 'none') return null
  if (hintMode === 'solo' && hintLevel > 1) return null

  const text = selectHintText(hintLevel, hintType, episodeHints, context, randomValue)
  return text || null
}
