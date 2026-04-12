/** ゲームフェーズ */
export type GamePhase = 'search' | 'novel' | 'investigation'

/** ゲーム状態（プレースホルダー — M0基盤構築で本実装） */
export interface GameState {
  currentEpisode: number
  phase: GamePhase
}
