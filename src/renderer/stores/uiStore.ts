import { create } from 'zustand'
import { devtools, subscribeWithSelector } from 'zustand/middleware'
import type { UIState, ErrorState, HintDisplay } from '@common/types/ui'

/** uiStore アクション型 */
export interface UIActions {
  setError: (error: ErrorState) => void
  clearError: () => void
  setLoading: (isLoading: boolean) => void
  showToast: (message: string, durationMs?: number) => void
  hideToast: () => void
  updateIdleTimer: (lastInteractionAt: number) => void
  showHint: (text: string, type: HintDisplay['type']) => void
  dismissHint: () => void
  resetIdleTimer: () => void
  triggerOfu: (stage: 'O1' | 'O2' | 'O3') => void
  clearOfuStage: () => void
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
  toast: { message: '', isVisible: false },
}

export const useUiStore = create<UIState & UIActions>()(
  devtools(
    subscribeWithSelector((set) => ({
      ...initialUIState,

      setError: (error: ErrorState) => set({ error }, false, 'setError'),

      clearError: () => set({ error: null }, false, 'clearError'),

      setLoading: (isLoading: boolean) => set({ isLoading }, false, 'setLoading'),

      showToast: (message: string, durationMs = 2000) => {
        set({ toast: { message, isVisible: true } }, false, 'showToast')
        setTimeout(() => {
          set({ toast: { message: '', isVisible: false } }, false, 'hideToast')
        }, durationMs)
      },

      hideToast: () => set({ toast: { message: '', isVisible: false } }, false, 'hideToast'),

      updateIdleTimer: (lastInteractionAt: number) =>
        set(
          { idleTimer: { ...useUiStore.getState().idleTimer, lastInteractionAt } },
          false,
          'updateIdleTimer',
        ),

      showHint: (text: string, type: HintDisplay['type']) =>
        set({ hint: { isVisible: true, text, type } }, false, 'showHint'),

      dismissHint: () =>
        set({ hint: { isVisible: false, text: '', type: 'idle' } }, false, 'dismissHint'),

      resetIdleTimer: () =>
        set(
          {
            idleTimer: { lastInteractionAt: Date.now(), currentHintLevel: 0 },
            hint: { isVisible: false, text: '', type: 'idle' },
          },
          false,
          'resetIdleTimer',
        ),

      triggerOfu: (stage: 'O1' | 'O2' | 'O3') => set({ offuStage: stage }, false, 'triggerOfu'),

      clearOfuStage: () => set({ offuStage: null }, false, 'clearOfuStage'),
    })),
    { name: 'uiStore' },
  ),
)
