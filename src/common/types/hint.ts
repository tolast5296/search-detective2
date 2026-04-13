import type { PhaseState } from '@common/game-types'

/** ヒント選択に必要なコンテキスト情報（game_design_spec.md §3.5.7） */
export interface HintContext {
  currentPhase: PhaseState
  discoveredCount: number
  viewedCount: number
  lastHintLevel: number
}

/** 詰まり検知の閾値（game_design_spec.md §3.5.7） */
export interface StuckThreshold {
  minElapsedSeconds: number
  minProgressDelta: number
}

/** ヒントレベル（0=なし、1=独り言、2=具体ヒント、3=ハイライト絞り込み） */
export type HintLevel = 0 | 1 | 2 | 3
