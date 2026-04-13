import { useState, useCallback } from 'react'
import type { HypothesisCard } from '@common/game-types'
import uiText from '@renderer/data/hypothesis-ui-text.json'

interface EliminatedEntry {
  hypothesis: HypothesisCard
  factCardValue?: string
}

interface EliminationStackProps {
  eliminatedEntries: EliminatedEntry[]
  onClose?: () => void
}

export function EliminationStack({
  eliminatedEntries,
  onClose,
}: EliminationStackProps): JSX.Element {
  const [isExpanded, setIsExpanded] = useState(false)
  const count = eliminatedEntries.length

  const handleToggle = useCallback(() => {
    setIsExpanded((prev) => !prev)
  }, [])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        handleToggle()
      }
      if (e.key === 'Escape' && isExpanded) {
        setIsExpanded(false)
      }
    },
    [handleToggle, isExpanded],
  )

  const handleBackdropClick = useCallback(() => {
    setIsExpanded(false)
    onClose?.()
  }, [onClose])

  if (count === 0) {
    return <div style={{ width: 120, height: 80, flexShrink: 0 }} aria-hidden="true" />
  }

  const stackOffset = count === 1 ? 0 : count === 2 ? 4 : 8
  const stackLayers = Math.min(count, 3)

  return (
    <div style={{ position: 'relative', flexShrink: 0 }}>
      <div
        className="elimination-stack"
        style={{
          width: 120,
          height: 80,
          position: 'relative',
          cursor: 'pointer',
        }}
        role="button"
        tabIndex={0}
        aria-label={`${uiText.elimination.stackAriaLabel}: ${count}${uiText.elimination.stackCountSuffix}`}
        onClick={handleToggle}
        onKeyDown={handleKeyDown}
      >
        {Array.from({ length: stackLayers }).map((_, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: i * (stackOffset / (stackLayers - 1 || 1)),
              top: i * (stackOffset / (stackLayers - 1 || 1)),
              width: 100,
              height: 64,
              borderRadius: 'var(--radius-card, 4px)',
              border: '1px solid var(--color-ink-primary, #1A1A2E)',
              backgroundColor: 'var(--color-bg-base-soft, #FAF6EA)',
              opacity: 0.3,
            }}
          />
        ))}

        <div
          className="elimination-stack__badge"
          style={{
            position: 'absolute',
            right: 0,
            top: 0,
            minWidth: 24,
            height: 24,
            borderRadius: 'var(--radius-pill, 9999px)',
            backgroundColor: 'var(--color-accent-shu, #C8102E)',
            color: 'var(--color-bg-base, #F5EFE0)',
            fontSize: 12,
            fontFamily: 'var(--font-gothic, sans-serif)',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 6px',
            transform: 'scale(1)',
            transition: 'transform 160ms',
          }}
        >
          ×{count}
        </div>
      </div>

      {isExpanded && (
        <>
          <div
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 'var(--z-dropdown, 100)' as unknown as number,
            }}
            onClick={handleBackdropClick}
            aria-hidden="true"
          />
          <div
            className="elimination-stack__popup"
            role="dialog"
            aria-label={uiText.elimination.popupTitle}
            style={{
              position: 'absolute',
              bottom: 88,
              right: 0,
              zIndex: 101,
              backgroundColor: 'var(--color-bg-base, #F5EFE0)',
              border: '1px solid var(--color-ink-primary, #1A1A2E)',
              borderRadius: 'var(--radius-card, 4px)',
              boxShadow: '0 4px 16px rgba(26, 26, 46, 0.12)',
              padding: 12,
              minWidth: 200,
              maxHeight: 300,
              overflowY: 'auto',
            }}
          >
            <h3
              style={{
                fontFamily: 'var(--font-gothic, sans-serif)',
                fontSize: 12,
                fontWeight: 500,
                color: 'var(--color-ink-secondary, #2B2F4A)',
                marginBottom: 8,
              }}
            >
              {uiText.elimination.popupTitle}
            </h3>
            {eliminatedEntries.map((entry) => (
              <div
                key={entry.hypothesis.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '6px 0',
                  borderBottom: '1px solid rgba(26, 26, 46, 0.1)',
                  opacity: 0.6,
                }}
              >
                <span
                  style={{
                    color: 'var(--color-accent-shu, #C8102E)',
                    fontWeight: 700,
                    fontSize: 16,
                  }}
                >
                  ×
                </span>
                <div>
                  <div
                    style={{
                      fontFamily: 'var(--font-mincho, serif)',
                      fontSize: 14,
                      color: 'var(--color-ink-primary, #1A1A2E)',
                    }}
                  >
                    {entry.hypothesis.text}
                  </div>
                  {entry.factCardValue && (
                    <div
                      style={{
                        fontFamily: 'var(--font-gothic, sans-serif)',
                        fontSize: 11,
                        color: 'var(--color-ink-secondary, #2B2F4A)',
                      }}
                    >
                      {uiText.elimination.eliminatedByLabel}: {entry.factCardValue}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
