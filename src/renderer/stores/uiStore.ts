import { create } from 'zustand'
import { devtools, subscribeWithSelector } from 'zustand/middleware'
import type { UIState, ErrorState } from '@common/types/ui'

/** uiStore アクション型 */
export interface UIActions {
  setError: (error: ErrorState) => void
  clearError: () => void
  setLoading: (isLoading: boolean) => void
}

export const initialUIState: UIState = {
  isLoading: false,
  error: null,
  emptyState: null,
  peekingEffect: {
    voiceWaveform: true,
    silhouette: false,
    fingerShadow: false,
  },
  idleTimer: {
    lastInteractionAt: 0,
    currentHintLevel: 0,
  },
  hint: {
    isVisible: false,
    text: '',
    type: 'idle',
  },
  colorTone: 'default',
  frameShadow: 'normal',
  transitionState: 'idle',
  offuStage: 'O1',
}

export const useUiStore = create<UIState & UIActions>()(
  devtools(
    subscribeWithSelector((set) => ({
      ...initialUIState,

      setError: (error: ErrorState) => set({ error }, false, 'setError'),

      clearError: () => set({ error: null }, false, 'clearError'),

      setLoading: (isLoading: boolean) => set({ isLoading }, false, 'setLoading'),
    })),
    { name: 'uiStore' },
  ),
)
