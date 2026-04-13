import { useEffect, useRef } from 'react'
import { useGameStore } from '@renderer/stores/gameStore'
import type { PhaseTransitionTriggers } from '@common/types/novel'

/**
 * フェーズ遷移を監視・トリガーするカスタムhook
 *
 * ノベルパートの currentSceneId が phaseTransitionTriggers のトリガーIDと一致したとき
 * gameStore.setPhase() を呼び出してフェーズを進行させる。
 *
 * refs: data_flow.md §8, state_management.md §4.1.1
 */
export function usePhaseTransition(triggers: PhaseTransitionTriggers | null): void {
  const currentSceneId = useGameStore((s) => s.novel.currentSceneId)
  const phase = useGameStore((s) => s.phase)
  const setPhase = useGameStore((s) => s.setPhase)
  const firedRef = useRef<Set<string>>(new Set())

  // エピソードリセット時にfired記録をクリア
  useEffect(() => {
    firedRef.current = new Set()
  }, [phase.currentEpisode])

  useEffect(() => {
    if (!triggers || !currentSceneId) return

    // Phase 1 → Phase 2: 手がかり充足条件到達
    if (
      currentSceneId === triggers.toPhase2 &&
      phase.phase === 1 &&
      !firedRef.current.has('toPhase2')
    ) {
      firedRef.current.add('toPhase2')
      setPhase({
        ...phase,
        phase: 2,
        subPhase: null,
      })
    }

    // Phase 2 → Phase 2.5（Episode 5 のみ。triggers.toPhase2_5 が定義されている場合）
    if (
      triggers.toPhase2_5 &&
      currentSceneId === triggers.toPhase2_5 &&
      phase.phase === 2 &&
      !firedRef.current.has('toPhase2_5')
    ) {
      firedRef.current.add('toPhase2_5')
      setPhase({
        ...phase,
        phase: 2.5,
        subPhase: null,
      })
    }

    // → Phase 3 (ending): エンディングトリガー到達
    if (currentSceneId === triggers.toEnding && !firedRef.current.has('toEnding')) {
      firedRef.current.add('toEnding')
      setPhase({
        ...phase,
        phase: 3,
        subPhase: 'ending',
      })
    }
  }, [currentSceneId, triggers, phase, setPhase])
}
