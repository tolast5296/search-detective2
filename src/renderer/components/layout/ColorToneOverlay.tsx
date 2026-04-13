import { useUiStore } from '@renderer/stores/uiStore'
import type { UIState } from '@common/types/ui'

const TONE_COLORS: Record<UIState['colorTone'], string | null> = {
  default: null,
  lavender: 'rgba(180, 160, 210, 0.08)',
  whiteout: 'rgba(255, 255, 255, 0.7)',
  morningCream: 'rgba(255, 245, 225, 0.15)',
  eveningDusk: 'rgba(200, 140, 100, 0.12)',
}

/** 色調オーバーレイ（state_management.md §4.3 / phase_transitions.md §2） */
export function ColorToneOverlay(): JSX.Element | null {
  const colorTone = useUiStore((s) => s.colorTone)

  const bgColor = TONE_COLORS[colorTone]
  if (!bgColor) return null

  return (
    <div
      data-testid="color-tone-overlay"
      data-tone={colorTone}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 55,
        pointerEvents: 'none',
        backgroundColor: bgColor,
        transition: 'background-color 800ms cubic-bezier(0.2, 0, 0, 1)',
        willChange: 'opacity',
      }}
    />
  )
}
