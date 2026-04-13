import type { EpisodeUnlockProgress } from '@common/game-types'

/** エピソードの総数 */
const MAX_EPISODE = 5

/** デフォルトの進捗（第1話のみ解放済み） */
export const DEFAULT_UNLOCK_PROGRESS: EpisodeUnlockProgress = {
  unlockedEpisodes: [1],
  completedEpisodes: [],
}

/**
 * 解放済みエピソード番号の一覧を昇順で返す
 */
export function getUnlockedEpisodes(progress: EpisodeUnlockProgress): number[] {
  return [...progress.unlockedEpisodes].sort((a, b) => a - b)
}

/**
 * 指定エピソードがクリア済みかどうかを判定する
 */
export function isEpisodeCompleted(progress: EpisodeUnlockProgress, episodeId: number): boolean {
  return progress.completedEpisodes.includes(episodeId)
}

/**
 * エピソードクリア後に次話を解放し、クリア済みに追加した新しい進捗を返す
 *
 * - completedEpisodes にクリアしたエピソードを追加
 * - 次話（completedEpisodeId + 1）が MAX_EPISODE 以内なら unlockedEpisodes に追加
 * - 既にクリア済み・解放済みの場合は重複しない
 */
export function unlockNextEpisode(
  progress: EpisodeUnlockProgress,
  completedEpisodeId: number,
): EpisodeUnlockProgress {
  const completedEpisodes = progress.completedEpisodes.includes(completedEpisodeId)
    ? [...progress.completedEpisodes]
    : [...progress.completedEpisodes, completedEpisodeId]

  const nextEpisode = completedEpisodeId + 1
  let unlockedEpisodes = [...progress.unlockedEpisodes]

  if (nextEpisode <= MAX_EPISODE && !unlockedEpisodes.includes(nextEpisode)) {
    unlockedEpisodes = [...unlockedEpisodes, nextEpisode]
  }

  return {
    ...progress,
    unlockedEpisodes,
    completedEpisodes,
  }
}
