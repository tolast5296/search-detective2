import { useUiStore } from '@renderer/stores/uiStore'

/** シルエットオーバーレイ（design_system.md §6.5 / phase_transitions.md §2） */
export function SilhouetteOverlay(): JSX.Element | null {
  const visible = useUiStore((s) => s.peekingEffect.silhouette)

  if (!visible) return null

  return (
    <div
      data-testid="silhouette-overlay"
      style={{
        position: 'fixed',
        top: 0,
        right: 0,
        zIndex: 60,
        pointerEvents: 'none',
        opacity: 0.25,
        animation: 'fadeIn 400ms cubic-bezier(0, 0, 0, 1)',
        willChange: 'opacity',
      }}
    >
      <svg width="120" height="160" viewBox="0 0 120 160" aria-hidden="true">
        {/* 頭部シルエット */}
        <ellipse cx="60" cy="40" rx="28" ry="32" fill="#1a1a2e" filter="url(#silBlur)" />
        {/* 肩部シルエット */}
        <ellipse cx="60" cy="100" rx="50" ry="36" fill="#1a1a2e" filter="url(#silBlur)" />
        <defs>
          <filter id="silBlur">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>
      </svg>
    </div>
  )
}
