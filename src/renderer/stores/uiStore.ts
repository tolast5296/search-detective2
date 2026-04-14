import { create } from 'zustand'
import { devtools, subscribeWithSelector } from 'zustand/middleware'
import type { UIState, ErrorState, HintDisplay, SettingsState, TextSpeed } from '@common/types/ui'
import type { HintMode } from '@common/game-types'

const SETTINGS_STORAGE_KEY = 'search-detective-settings'

const DEFAULT_SETTINGS: SettingsState = {
  textSpeed: 'normal',
  masterVolume: 80,
  hintMode: 'partner',
}

function loadSettings(): SettingsState {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (!raw) return DEFAULT_SETTINGS
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) return DEFAULT_SETTINGS
    const obj = parsed as Record<string, unknown>
    return {
      textSpeed:
        obj.textSpeed === 'slow' || obj.textSpeed === 'normal' || obj.textSpeed === 'fast'
          ? obj.textSpeed
          : DEFAULT_SETTINGS.textSpeed,
      masterVolume:
        typeof obj.masterVolume === 'number' && obj.masterVolume >= 0 && obj.masterVolume <= 100
          ? obj.masterVolume
          : DEFAULT_SETTINGS.masterVolume,
      hintMode:
        obj.hintMode === 'solo' ||
        obj.hintMode === 'partner' ||
        obj.hintMode === 'guided' ||
        obj.hintMode === 'none'
          ? (obj.hintMode as HintMode)
          : DEFAULT_SETTINGS.hintMode,
    }
  } catch {
    return DEFAULT_SETTINGS
  }
}

function persistSettings(settings: SettingsState): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings))
  } catch {
    // localStorage書き込み失敗は無視
  }
}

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
  setTransitionState: (state: UIState['transitionState']) => void
  setTextSpeed: (speed: TextSpeed) => void
  setMasterVolume: (volume: number) => void
  setHintMode: (mode: HintMode) => void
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
  settings: loadSettings(),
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

      setTransitionState: (state: UIState['transitionState']) =>
        set({ transitionState: state }, false, 'setTransitionState'),

      setTextSpeed: (speed: TextSpeed) => {
        const settings = { ...useUiStore.getState().settings, textSpeed: speed }
        persistSettings(settings)
        set({ settings }, false, 'setTextSpeed')
      },

      setMasterVolume: (volume: number) => {
        const clamped = Math.max(0, Math.min(100, volume))
        const settings = { ...useUiStore.getState().settings, masterVolume: clamped }
        persistSettings(settings)
        set({ settings }, false, 'setMasterVolume')
      },

      setHintMode: (mode: HintMode) => {
        const settings = { ...useUiStore.getState().settings, hintMode: mode }
        persistSettings(settings)
        set({ settings }, false, 'setHintMode')
      },
    })),
    { name: 'uiStore' },
  ),
)
