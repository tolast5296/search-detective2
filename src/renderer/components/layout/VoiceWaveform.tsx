import { useUiStore } from '@renderer/stores/uiStore'

/** 音声波形インジケータ（design_system.md §6.5 / phase_transitions.md §2） */
export function VoiceWaveform(): JSX.Element | null {
  const visible = useUiStore((s) => s.peekingEffect.voiceWaveform)

  if (!visible) return null

  return (
    <div
      data-testid="voice-waveform"
      style={{
        position: 'fixed',
        right: 8,
        top: '50%',
        transform: 'translateY(-50%)',
        zIndex: 60,
        pointerEvents: 'none',
        opacity: 0.4,
        animation: 'voiceWaveformPulse 2400ms ease-in-out infinite',
        willChange: 'opacity',
      }}
    >
      <svg width="16" height="80" viewBox="0 0 16 80" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => {
          const height = [12, 20, 28, 20, 12][i]
          const y = 40 - height / 2
          return (
            <rect
              key={i}
              x={i * 4}
              y={y}
              width="2"
              rx="1"
              height={height}
              fill="#6bb7c8"
              style={{
                animation: `waveformBar${i} 1600ms ease-in-out infinite`,
                animationDelay: `${i * 120}ms`,
              }}
            >
              <animate
                attributeName="height"
                values={`${height};${height * 1.6};${height}`}
                dur="1.6s"
                begin={`${i * 0.12}s`}
                repeatCount="indefinite"
              />
              <animate
                attributeName="y"
                values={`${y};${40 - (height * 1.6) / 2};${y}`}
                dur="1.6s"
                begin={`${i * 0.12}s`}
                repeatCount="indefinite"
              />
            </rect>
          )
        })}
      </svg>
    </div>
  )
}
