import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { usePhaseTransition } from './usePhaseTransition'
import { useGameStore, _resetLoadedScenes } from '@renderer/stores/gameStore'
import type { PhaseTransitionTriggers } from '@common/types/novel'

const triggers: PhaseTransitionTriggers = {
  toPhase2: 'ep1-breakthrough',
  toEnding: 'ep1-truth',
}

function resetStores(): void {
  _resetLoadedScenes()
  useGameStore.setState(useGameStore.getInitialState(), true)
}

describe('usePhaseTransition', () => {
  beforeEach(resetStores)

  it('triggers が null のとき何も起こらない', () => {
    useGameStore.setState({
      novel: {
        currentSceneId: 'ep1-breakthrough',
        currentLineIndex: 0,
        isAutoMode: false,
        dialogueHistory: [],
      },
    })
    renderHook(() => usePhaseTransition(null))
    expect(useGameStore.getState().phase.phase).toBe(1)
  })

  it('Phase 1 → Phase 2: currentSceneId が toPhase2 に一致したとき遷移する', () => {
    renderHook(() => usePhaseTransition(triggers))

    act(() => {
      useGameStore.setState({
        novel: {
          currentSceneId: 'ep1-breakthrough',
          currentLineIndex: 0,
          isAutoMode: false,
          dialogueHistory: [],
        },
      })
    })

    expect(useGameStore.getState().phase.phase).toBe(2)
    expect(useGameStore.getState().phase.subPhase).toBeNull()
  })

  it('Phase 2 → Phase 3 (ending): currentSceneId が toEnding に一致したとき遷移する', () => {
    // まず Phase 2 にする
    useGameStore.setState({
      phase: {
        phase: 2,
        subPhase: null,
        isPlayerControlActive: true,
        currentEpisode: 1,
        playerChoice: null,
      },
    })

    renderHook(() => usePhaseTransition(triggers))

    act(() => {
      useGameStore.setState({
        novel: {
          currentSceneId: 'ep1-truth',
          currentLineIndex: 0,
          isAutoMode: false,
          dialogueHistory: [],
        },
      })
    })

    expect(useGameStore.getState().phase.phase).toBe(3)
    expect(useGameStore.getState().phase.subPhase).toBe('ending')
  })

  it('同じトリガーが二度発火しない', () => {
    renderHook(() => usePhaseTransition(triggers))

    // Phase 1 → 2
    act(() => {
      useGameStore.setState({
        novel: {
          currentSceneId: 'ep1-breakthrough',
          currentLineIndex: 0,
          isAutoMode: false,
          dialogueHistory: [],
        },
      })
    })
    expect(useGameStore.getState().phase.phase).toBe(2)

    // 一旦別のシーンに移動
    act(() => {
      useGameStore.setState({
        novel: {
          currentSceneId: 'ep1-investigation',
          currentLineIndex: 0,
          isAutoMode: false,
          dialogueHistory: [],
        },
      })
    })

    // 再度 breakthrough シーンに戻っても Phase 2 → 3 にならない（fired記録あり）
    act(() => {
      useGameStore.setState({
        novel: {
          currentSceneId: 'ep1-breakthrough',
          currentLineIndex: 0,
          isAutoMode: false,
          dialogueHistory: [],
        },
      })
    })
    expect(useGameStore.getState().phase.phase).toBe(2)
  })

  it('Phase 2.5 トリガーが定義されている場合に Phase 2 → 2.5 に遷移する', () => {
    const triggersWithPhase25: PhaseTransitionTriggers = {
      ...triggers,
      toPhase2_5: 'ep5-identity-reveal',
    }

    useGameStore.setState({
      phase: {
        phase: 2,
        subPhase: null,
        isPlayerControlActive: true,
        currentEpisode: 5,
        playerChoice: null,
      },
    })

    renderHook(() => usePhaseTransition(triggersWithPhase25))

    act(() => {
      useGameStore.setState({
        novel: {
          currentSceneId: 'ep5-identity-reveal',
          currentLineIndex: 0,
          isAutoMode: false,
          dialogueHistory: [],
        },
      })
    })

    expect(useGameStore.getState().phase.phase).toBe(2.5)
  })
})
