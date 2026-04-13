import { useCallback, useState, useRef } from 'react'
import type { HypothesisCard as HypothesisCardData } from '@common/game-types'
import uiText from '@renderer/data/hypothesis-ui-text.json'

/** 丸付き数字（①〜⑨） */
const CIRCLED_NUMBERS = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨']

export type HypothesisCardStatus =
  | 'candidate'
  | 'locked'
  | 'drop-target'
  | 'eliminating'
  | 'eliminated'
  | 'surviving'
  | 'disabled'

interface HypothesisCardProps {
  card: HypothesisCardData
  index: number
  displayStatus: HypothesisCardStatus
  scale: number
  isSurvivor: boolean
  onDrop?: (hypothesisId: string) => void
  onDragEnter?: (hypothesisId: string) => void
  onDragLeave?: (hypothesisId?: string) => void
}

export function HypothesisCard({
  card,
  index,
  displayStatus,
  scale,
  isSurvivor,
  onDrop,
  onDragEnter,
  onDragLeave,
}: HypothesisCardProps): JSX.Element {
  const [showTooltip, setShowTooltip] = useState(false)

  const circledNumber = CIRCLED_NUMBERS[index] ?? `${index + 1}`
  const label = isSurvivor
    ? uiText.card.truthLabel
    : `${uiText.card.hypothesisPrefix}${circledNumber}`
  const isLocked = displayStatus === 'locked'
  const isEliminated = displayStatus === 'eliminated' || displayStatus === 'eliminating'
  const isDropTarget = displayStatus === 'drop-target'
  const isSurviving = displayStatus === 'surviving'
  const isDisabled = displayStatus === 'disabled'
  const canReceiveDrops =
    !isLocked && !isEliminated && !isSurviving && !isDisabled && displayStatus !== 'eliminating'

  const handleDragOver = useCallback(
    (e: React.DragEvent) => {
      if (!canReceiveDrops) {
        e.dataTransfer.dropEffect = 'none'
        return
      }
      e.preventDefault()
      e.dataTransfer.dropEffect = 'copy'
    },
    [canReceiveDrops],
  )

  const handleDragEnterEvent = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      if (canReceiveDrops) {
        onDragEnter?.(card.id)
      }
    },
    [canReceiveDrops, card.id, onDragEnter],
  )

  const handleDragLeaveEvent = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      onDragLeave?.(card.id)
    },
    [card.id, onDragLeave],
  )

  const handleDropEvent = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      if (canReceiveDrops) {
        onDrop?.(card.id)
      }
      onDragLeave?.(card.id)
    },
    [canReceiveDrops, card.id, onDrop, onDragLeave],
  )

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && canReceiveDrops) {
        onDrop?.(card.id)
      }
    },
    [canReceiveDrops, card.id, onDrop],
  )

  const tooltipTimerRef = useRef<ReturnType<typeof setTimeout>>()
  const handleMouseEnter = useCallback(() => {
    if (!isLocked) return
    tooltipTimerRef.current = setTimeout(() => setShowTooltip(true), 500)
  }, [isLocked])

  const handleMouseLeave = useCallback(() => {
    clearTimeout(tooltipTimerRef.current)
    setShowTooltip(false)
  }, [])

  const ariaLabel = isLocked
    ? uiText.card.lockedAriaLabel
    : `${isSurvivor ? uiText.card.survivingAriaPrefix : isEliminated ? uiText.card.eliminatedAriaPrefix : uiText.card.candidateAriaPrefix}: ${card.text}`

  const className = `hypothesis-card hypothesis-card--${displayStatus}`

  const style: React.CSSProperties = {
    width: 160,
    height: 80,
    padding: 12,
    borderRadius: 'var(--radius-card, 4px)',
    boxShadow: 'var(--shadow-card, 0 2px 8px rgba(26, 26, 46, 0.08))',
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    cursor: isLocked || isDisabled ? 'not-allowed' : isEliminated ? 'default' : 'pointer',
    opacity: isEliminated ? 0.3 : isDisabled ? 0.4 : 1,
    transform: `scale(${scale})`,
    transformOrigin: 'center',
    transition:
      'transform 400ms cubic-bezier(0.2, 0, 0, 1), opacity 240ms, border-color 160ms, background-color 240ms',
    backgroundColor: isSurviving
      ? 'rgba(122, 158, 84, 0.08)'
      : isLocked
        ? 'rgba(26, 26, 46, 0.05)'
        : 'var(--color-bg-base-soft, #FAF6EA)',
    border: isDropTarget
      ? '2px solid var(--color-accent-ai, #2E5077)'
      : isSurviving
        ? '2px solid var(--color-accent-wakakusa, #7A9E54)'
        : isLocked
          ? '1px dashed var(--color-ink-secondary, #2B2F4A)'
          : '1px solid var(--color-ink-primary, #1A1A2E)',
    willChange: 'transform, opacity',
    flexShrink: 0,
  }

  return (
    <div
      className={className}
      style={style}
      role="listitem"
      tabIndex={canReceiveDrops ? 0 : -1}
      aria-label={ariaLabel}
      aria-disabled={isLocked || isDisabled || undefined}
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnterEvent}
      onDragLeave={handleDragLeaveEvent}
      onDrop={handleDropEvent}
      onKeyDown={handleKeyDown}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <span
        style={{
          fontFamily: 'var(--font-gothic, sans-serif)',
          fontSize: 12,
          fontWeight: 500,
          color: 'var(--color-ink-secondary, #2B2F4A)',
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontFamily: 'var(--font-mincho, serif)',
          fontSize: 14,
          color: 'var(--color-ink-primary, #1A1A2E)',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {isLocked ? uiText.card.lockedText : card.text}
      </span>

      {showTooltip && isLocked && (
        <div
          role="tooltip"
          style={{
            position: 'absolute',
            bottom: -28,
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '4px 8px',
            fontSize: 12,
            fontFamily: 'var(--font-gothic, sans-serif)',
            backgroundColor: 'var(--color-ink-primary, #1A1A2E)',
            color: 'var(--color-bg-base, #F5EFE0)',
            borderRadius: 'var(--radius-pill, 9999px)',
            whiteSpace: 'nowrap',
            zIndex: 10,
          }}
        >
          {uiText.card.lockedTooltip}
        </div>
      )}
    </div>
  )
}
