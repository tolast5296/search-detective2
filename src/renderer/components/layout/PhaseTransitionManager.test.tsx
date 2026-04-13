import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { PhaseTransitionManager, detectTransition } from './PhaseTransitionManager'
import { useUiStore, initialUIState } from '@renderer/stores/uiStore'
import { useGameStore, initialGameState } from '@renderer/stores/gameStore'
import type { PhaseState } from '@common/game-types'

function resetStores(): void {
  useUiStore.setState(initialUIState)
  useGameStore.setState(initialGameState)
}

describe('detectTransition — 遷移種別の判定（純関数）', () => {
  const base: PhaseState = {
    phase: 1,
    subPhase: null,
    isPlayerControlActive: true,
    currentEpisode: 1,
    playerChoice: null,
  }

  it('Phase 1→2: phase1-to-2 を返す', () => {
    const result = detectTransition({ ...base, phase: 1 }, { ...base, phase: 2 })
    expect(result).toEqual({ kind: 'phase1-to-2', durationMs: 800 })
  })

  it('Phase 2→2.5: phase2-to-2.5 を返す', () => {
    const result = detectTransition({ ...base, phase: 2 }, { ...base, phase: 2.5 })
    expect(result).toEqual({ kind: 'phase2-to-2.5', durationMs: 400 })
  })

  it('Phase 2.5→3: phase2.5-to-3 を返す', () => {
    const result = detectTransition(
      { ...base, phase: 2.5 },
      { ...base, phase: 3, subPhase: 'autonomous' },
    )
    expect(result).toEqual({ kind: 'phase2.5-to-3', durationMs: 800 })
  })

  it('Phase 2→3: phase2.5-to-3 を返す（2.5スキップ時）', () => {
    const result = detectTransition(
      { ...base, phase: 2 },
      { ...base, phase: 3, subPhase: 'autonomous' },
    )
    expect(result).toEqual({ kind: 'phase2.5-to-3', durationMs: 800 })
  })

  it('Phase 3 finalSearch→ending: phase3-to-ending を返す', () => {
    const result = detectTransition(
      { ...base, phase: 3, subPhase: 'finalSearch' },
      { ...base, phase: 3, subPhase: 'ending' },
    )
    expect(result).toEqual({ kind: 'phase3-to-ending', durationMs: 800 })
  })

  it('同一フェーズ（変化なし）: null を返す', () => {
    const result = detectTransition({ ...base, phase: 1 }, { ...base, phase: 1 })
    expect(result).toBeNull()
  })

  it('Phase 3 autonomous→finalSearch: null を返す（遷移演出なし）', () => {
    const result = detectTransition(
      { ...base, phase: 3, subPhase: 'autonomous' },
      { ...base, phase: 3, subPhase: 'finalSearch' },
    )
    expect(result).toBeNull()
  })
})

describe('PhaseTransitionManager — コンポーネント', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    resetStores()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('初期状態ではオーバーレイが表示されない', () => {
    render(<PhaseTransitionManager />)
    expect(screen.queryByTestId('phase-transition-overlay')).toBeNull()
  })

  it('Phase 1→2 遷移時にオーバーレイが表示される', () => {
    render(<PhaseTransitionManager />)

    act(() => {
      useGameStore.setState({
        phase: { ...initialGameState.phase, phase: 2 },
      })
    })

    const overlay = screen.getByTestId('phase-transition-overlay')
    expect(overlay).toBeTruthy()
    expect(overlay.dataset.transition).toBe('phase1-to-2')
  })

  it('遷移中に transitionState が transitioning になる', () => {
    render(<PhaseTransitionManager />)

    act(() => {
      useGameStore.setState({
        phase: { ...initialGameState.phase, phase: 2 },
      })
    })

    expect(useUiStore.getState().transitionState).toBe('transitioning')
  })

  it('遷移完了後にオーバーレイが消え、transitionState が idle に戻る', () => {
    render(<PhaseTransitionManager />)

    act(() => {
      useGameStore.setState({
        phase: { ...initialGameState.phase, phase: 2 },
      })
    })

    expect(screen.getByTestId('phase-transition-overlay')).toBeTruthy()
    expect(useUiStore.getState().transitionState).toBe('transitioning')

    act(() => {
      vi.advanceTimersByTime(800)
    })

    expect(screen.queryByTestId('phase-transition-overlay')).toBeNull()
    expect(useUiStore.getState().transitionState).toBe('idle')
  })

  it('Phase 2→2.5 遷移: 400ms で完了する', () => {
    // まず Phase 2 に設定
    useGameStore.setState({
      phase: { ...initialGameState.phase, phase: 2 },
    })

    render(<PhaseTransitionManager />)

    act(() => {
      useGameStore.setState({
        phase: { ...initialGameState.phase, phase: 2.5 },
      })
    })

    expect(screen.getByTestId('phase-transition-overlay')).toBeTruthy()
    expect(screen.getByTestId('phase-transition-overlay').dataset.transition).toBe('phase2-to-2.5')

    act(() => {
      vi.advanceTimersByTime(400)
    })

    expect(screen.queryByTestId('phase-transition-overlay')).toBeNull()
    expect(useUiStore.getState().transitionState).toBe('idle')
  })

  it('Phase 2.5→3 遷移: クロスフェードオーバーレイが表示される', () => {
    useGameStore.setState({
      phase: { ...initialGameState.phase, phase: 2.5 },
    })

    render(<PhaseTransitionManager />)

    act(() => {
      useGameStore.setState({
        phase: { ...initialGameState.phase, phase: 3, subPhase: 'autonomous' },
      })
    })

    const overlay = screen.getByTestId('phase-transition-overlay')
    expect(overlay.dataset.transition).toBe('phase2.5-to-3')
  })

  it('Phase 3→ending 遷移: エンディングフェードが表示される', () => {
    useGameStore.setState({
      phase: { ...initialGameState.phase, phase: 3, subPhase: 'finalSearch' },
    })

    render(<PhaseTransitionManager />)

    act(() => {
      useGameStore.setState({
        phase: { ...initialGameState.phase, phase: 3, subPhase: 'ending' },
      })
    })

    const overlay = screen.getByTestId('phase-transition-overlay')
    expect(overlay.dataset.transition).toBe('phase3-to-ending')
  })

  it('オーバーレイの pointer-events が none で操作を透過する', () => {
    render(<PhaseTransitionManager />)

    act(() => {
      useGameStore.setState({
        phase: { ...initialGameState.phase, phase: 2 },
      })
    })

    const overlay = screen.getByTestId('phase-transition-overlay')
    expect(overlay.style.pointerEvents).toBe('none')
  })

  it('遷移対象外のフェーズ変更ではオーバーレイが表示されない', () => {
    useGameStore.setState({
      phase: { ...initialGameState.phase, phase: 3, subPhase: 'autonomous' },
    })

    render(<PhaseTransitionManager />)

    act(() => {
      useGameStore.setState({
        phase: { ...initialGameState.phase, phase: 3, subPhase: 'finalSearch' },
      })
    })

    expect(screen.queryByTestId('phase-transition-overlay')).toBeNull()
    expect(useUiStore.getState().transitionState).toBe('idle')
  })
})
