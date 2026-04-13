/**
 * プレイ時間計測 pure functions（#161 PlaytimeTracker）
 *
 * Date.now() は引数として受け取る（CLAUDE.md pure function設計ルール）
 */

/** セッション開始時刻から経過秒数を算出する */
export function calculateElapsedTime(sessionStartTime: number, currentTime: number): number {
  const elapsed = Math.floor((currentTime - sessionStartTime) / 1000)
  return Math.max(0, elapsed)
}

/** プレイ時間を「HH:MM:SS」形式の文字列に変換する */
export function formatPlaytime(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds))
  const hours = Math.floor(clamped / 3600)
  const minutes = Math.floor((clamped % 3600) / 60)
  const seconds = clamped % 60
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

/** 既存プレイ時間に経過時間を加算する */
export function addPlaytime(existing: number, elapsed: number): number {
  return existing + Math.max(0, elapsed)
}
