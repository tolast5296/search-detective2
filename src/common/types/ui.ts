/** エラー状態（state_management.md §4.3） */
export interface ErrorState {
  message: string
  isRecoverable: boolean
}

/** 空状態（state_management.md §4.3） */
export interface EmptyState {
  type: 'noResults' | 'noSelection' | 'noCards'
  message: string
}

/** 覗き込み演出（state_management.md §4.3） */
export interface PeekingEffect {
  voiceWaveform: boolean
  silhouette: boolean
  fingerShadow: boolean
}

/** アイドルタイマー（state_management.md §4.3） */
export interface IdleTimer {
  lastInteractionAt: number
  currentHintLevel: number
}

/** ヒント表示（state_management.md §4.3） */
export interface HintDisplay {
  isVisible: boolean
  text: string
  type: 'idle' | 'wrongAnswer' | 'stuckDetection'
}

/** おっふ演出ステージ（state_management.md §4.3） */
export type OffuStage = 'O1' | 'O2' | 'O3' | null

/** トースト通知（save_load.md §3.3） */
export interface ToastState {
  message: string
  isVisible: boolean
}

/** uiStore 全体型（state_management.md §4.3） */
export interface UIState {
  isLoading: boolean
  error: ErrorState | null
  emptyState: EmptyState | null
  peekingEffect: PeekingEffect
  idleTimer: IdleTimer
  hint: HintDisplay
  colorTone: 'default' | 'lavender' | 'whiteout' | 'morningCream' | 'eveningDusk'
  frameShadow: 'normal' | 'strong'
  transitionState: 'idle' | 'transitioning'
  offuStage: OffuStage
  toast: ToastState
}
