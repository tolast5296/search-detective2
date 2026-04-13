import { useEffect, useRef, useState } from 'react'
import { useGameStore } from '@renderer/stores/gameStore'
import { useUiStore } from '@renderer/stores/uiStore'
import type { PhaseState } from '@common/game-types'

/**
 * フェーズ遷移の種別（phase_transitions.md §1-§5）
 *
 * - phase1-to-2: ホワイトフェード（800ms）
 * - phase2-to-2.5: レイアウト変化（400ms）
 * - phase2.5-to-3: クロスフェード（800ms）
 * - phase3-to-ending: エンディングフェードイン（800ms）
 */
type TransitionKind = 'phase1-to-2' | 'phase2-to-2.5' | 'phase2.5-to-3' | 'phase3-to-ending'

interface ActiveTransition {
  kind: TransitionKind
  durationMs: number
}

const DURATION_DELIBERATE = 800
const DURATION_SLOW = 400

/** 前後のフェーズを比較して発火すべき遷移種別を返す（純関数） */
export function detectTransition(prev: PhaseState, next: PhaseState): ActiveTransition | null {
  // Phase 1 → 2: ホワイトフェード
  if (prev.phase === 1 && next.phase === 2) {
    return { kind: 'phase1-to-2', durationMs: DURATION_DELIBERATE }
  }

  // Phase 2 → 2.5: レイアウト変化（仮説パネル出現等）
  if (prev.phase === 2 && next.phase === 2.5) {
    return { kind: 'phase2-to-2.5', durationMs: DURATION_SLOW }
  }

  // Phase 2/2.5 → 3: 検索→反論画面クロスフェード
  if ((prev.phase === 2 || prev.phase === 2.5) && next.phase === 3) {
    return { kind: 'phase2.5-to-3', durationMs: DURATION_DELIBERATE }
  }

  // Phase 3 → ending: エンディングフェードイン
  if (next.phase === 3 && next.subPhase === 'ending' && prev.subPhase !== 'ending') {
    return { kind: 'phase3-to-ending', durationMs: DURATION_DELIBERATE }
  }

  return null
}

const OVERLAY_STYLES: Record<TransitionKind, React.CSSProperties> = {
  'phase1-to-2': {
    backgroundColor: '#ffffff',
    animation: 'phase-white-pulse 800ms var(--ease-standard) forwards',
  },
  'phase2-to-2.5': {
    backgroundColor: 'rgba(191, 179, 217, 0.15)',
    animation: 'phase-subtle-flash 400ms var(--ease-decelerate) forwards',
  },
  'phase2.5-to-3': {
    backgroundColor: 'var(--color-ink-primary)',
    animation: 'phase-crossfade 800ms var(--ease-standard) forwards',
  },
  'phase3-to-ending': {
    backgroundColor: '#ffffff',
    animation: 'phase-ending-fade 800ms var(--ease-decelerate) forwards',
  },
}

/**
 * フェーズ遷移演出マネージャー（phase_transitions.md §1-§5）
 *
 * gameStore.phase の変更を検知し、遷移種別に応じたオーバーレイアニメーションを実行する。
 * 遷移中は uiStore.transitionState を 'transitioning' に設定して UI 操作をブロックする。
 */
export function PhaseTransitionManager(): JSX.Element | null {
  const phase = useGameStore((s) => s.phase)
  const prevPhaseRef = useRef<PhaseState>(phase)
  const [active, setActive] = useState<ActiveTransition | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const prev = prevPhaseRef.current
    prevPhaseRef.current = phase

    const transition = detectTransition(prev, phase)
    if (!transition) return

    // 前回のタイマーをクリア
    if (timerRef.current) clearTimeout(timerRef.current)

    useUiStore.getState().setTransitionState('transitioning')
    setActive(transition)

    timerRef.current = setTimeout(() => {
      setActive(null)
      useUiStore.getState().setTransitionState('idle')
      timerRef.current = null
    }, transition.durationMs)
  }, [phase])

  // クリーンアップ
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
        useUiStore.getState().setTransitionState('idle')
      }
    }
  }, [])

  if (!active) return null

  return (
    <div
      data-testid="phase-transition-overlay"
      data-transition={active.kind}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1200,
        pointerEvents: 'none',
        ...OVERLAY_STYLES[active.kind],
      }}
    />
  )
}
