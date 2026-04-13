import { useUiStore } from '@renderer/stores/uiStore'

/** 指の影（design_system.md §6.5 / phase_transitions.md §2 — Phase 2.5のみ） */
export function FingerShadow(): JSX.Element | null {
  const visible = useUiStore((s) => s.peekingEffect.fingerShadow)

  if (!visible) return null

  return (
    <div
      data-testid="finger-shadow"
      style={{
        position: 'fixed',
        bottom: 0,
        right: 24,
        zIndex: 60,
        pointerEvents: 'none',
        opacity: 0.18,
        animation: 'fadeIn 400ms cubic-bezier(0, 0, 0, 1)',
        willChange: 'opacity',
      }}
    >
      <svg width="60" height="80" viewBox="0 0 60 80" aria-hidden="true">
        {/* 指のシルエット（シンプルな楕円形状） */}
        <ellipse cx="20" cy="70" rx="8" ry="30" fill="#1a1a2e" filter="url(#fingerBlur)" />
        <ellipse cx="38" cy="72" rx="7" ry="26" fill="#1a1a2e" filter="url(#fingerBlur)" />
        <defs>
          <filter id="fingerBlur">
            <feGaussianBlur stdDeviation="4" />
          </filter>
        </defs>
      </svg>
    </div>
  )
}
