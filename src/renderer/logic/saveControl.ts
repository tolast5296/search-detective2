import type { PhaseState } from '@common/game-types'

/**
 * セーブ可否判定（state_management.md §4.1.2）
 *
 * UIのセーブボタン活性/非活性判定に使用する純関数。
 * phase:3/autonomous → false（自律行動中断は複雑）
 * phase:3/ending     → false（エンディング演出中断不可）
 * それ以外           → true
 */
export function canSave(phase: PhaseState): boolean {
  if (phase.phase === 3 && phase.subPhase === 'autonomous') {
    return false
  }
  if (phase.phase === 3 && phase.subPhase === 'ending') {
    return false
  }
  return true
}
