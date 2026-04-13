import { useEffect, useState } from 'react'

type OverlayPhase = 'idle' | 'appear' | 'bounce' | 'done'

interface EliminationOverlayProps {
  isActive: boolean
  onComplete: () => void
}

/**
 * 消去時の赤×マークオーバーレイ
 * - 赤×が中央にバウンス出現（scale 0→1.2→1.0）
 * - 完了後 onComplete コールバック
 */
export function EliminationOverlay({
  isActive,
  onComplete,
}: EliminationOverlayProps): JSX.Element | null {
  const [phase, setPhase] = useState<OverlayPhase>('idle')

  useEffect(() => {
    if (!isActive) {
      setPhase('idle')
      return
    }

    setPhase('appear')
    const bounceTimer = setTimeout(() => setPhase('bounce'), 160)
    const doneTimer = setTimeout(() => {
      setPhase('done')
      onComplete()
    }, 400)

    return () => {
      clearTimeout(bounceTimer)
      clearTimeout(doneTimer)
    }
  }, [isActive, onComplete])

  if (phase === 'idle') return null

  const scaleValue = phase === 'appear' ? 1.2 : phase === 'bounce' ? 1.0 : 1.0

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 5,
      }}
      aria-hidden="true"
    >
      <svg
        width={40}
        height={40}
        viewBox="0 0 40 40"
        style={{
          transform: `scale(${scaleValue})`,
          transition:
            phase === 'appear'
              ? 'transform 160ms cubic-bezier(0, 0, 0, 1)'
              : 'transform 240ms cubic-bezier(0.2, 0, 0, 1)',
        }}
      >
        <line
          x1={8}
          y1={8}
          x2={32}
          y2={32}
          stroke="var(--color-accent-shu, #C8102E)"
          strokeWidth={4}
          strokeLinecap="round"
        />
        <line
          x1={32}
          y1={8}
          x2={8}
          y2={32}
          stroke="var(--color-accent-shu, #C8102E)"
          strokeWidth={4}
          strokeLinecap="round"
        />
      </svg>
    </div>
  )
}
