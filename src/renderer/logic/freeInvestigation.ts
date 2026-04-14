import type { SubStoryDef } from '@common/game-types'

/**
 * 自由捜査ロジック pure functions（game_design_spec.md §3.5.6）
 *
 * - checkSubStoryParticipation: ノイズレコードのサブストーリー参加判定
 * - calculateSubStoryProgress: サブストーリー発見率算出
 * - getRewardText: ノイズレコード初閲覧時の報酬テキスト取得
 */

/**
 * ノイズレコードがサブストーリーに参加しているか判定する
 *
 * @param recordId 判定対象のレコードID
 * @param subStoryDefinitions サブストーリー定義一覧
 * @returns 参加しているサブストーリー定義、なければ null
 */
export function checkSubStoryParticipation(
  recordId: string,
  subStoryDefinitions: SubStoryDef[],
): SubStoryDef | null {
  return subStoryDefinitions.find((ss) => ss.participantRecordIds.includes(recordId)) ?? null
}

/**
 * サブストーリーの発見率を算出する
 *
 * @param subStory サブストーリー定義
 * @param discoveredRecordIds 発見済みレコードID一覧
 * @returns 発見数・全体数・完了フラグ
 */
export function calculateSubStoryProgress(
  subStory: SubStoryDef,
  discoveredRecordIds: string[],
): { discovered: number; total: number; isComplete: boolean } {
  const total = subStory.participantRecordIds.length
  const discovered = subStory.participantRecordIds.filter((id) =>
    discoveredRecordIds.includes(id),
  ).length
  return { discovered, total, isComplete: discovered >= total }
}

/**
 * ノイズレコード初閲覧時のコミカル報酬テキストを返す
 *
 * @param recordId レコードID
 * @param rewardTexts レコードIDごとの報酬テキスト辞書
 * @returns 報酬テキスト、なければ null
 */
export function getRewardText(
  recordId: string,
  rewardTexts: Record<string, string>,
): string | null {
  return rewardTexts[recordId] ?? null
}
