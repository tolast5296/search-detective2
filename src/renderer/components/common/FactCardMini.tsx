import { useCallback } from 'react'
import type { FactCard } from '@common/game-types'
import uiText from '@renderer/data/rebuttal-ui-text.json'

const CATEGORY_COLORS: Record<FactCard['category'], string> = {
  date: '#5B8C85',
  person: '#6B5B95',
  classification: '#4A6FA5',
  claim: '#C56C39',
  status: '#2E8B57',
  quote: '#8B6914',
  relation: '#7A5C58',
}

interface FactCardMiniProps {
  card: FactCard
  onRemove?: (cardId: string) => void
}

export function FactCardMini({ card, onRemove }: FactCardMiniProps): JSX.Element {
  const color = CATEGORY_COLORS[card.category]
  const categoryLabel =
    uiText.factCardMini.categories[card.category as keyof typeof uiText.factCardMini.categories]

  const handleRemove = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      onRemove?.(card.id)
    },
    [card.id, onRemove],
  )

  return (
    <div
      className="fact-card-mini"
      role="listitem"
      aria-label={`${categoryLabel}: ${card.value.slice(0, 20)}`}
      style={{
        width: 80,
        height: 60,
        borderTop: `3px solid ${color}`,
        backgroundColor: 'var(--color-bg-base-soft, #FAF6EA)',
        border: 'var(--border-hairline, 1px solid #1A1A2E)',
        borderTopColor: color,
        borderTopWidth: 3,
        borderRadius: 'var(--radius-card, 4px)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        position: 'relative',
        flexShrink: 0,
      }}
    >
      <div
        className="fact-card-mini__header"
        style={{
          fontFamily: 'var(--font-gothic)',
          fontSize: 'var(--font-size-xs, 12px)',
          padding: '2px 4px',
          lineHeight: 1.2,
          color: 'var(--color-ink-secondary, #2B2F4A)',
        }}
      >
        {categoryLabel}
      </div>
      <div
        className="fact-card-mini__body"
        style={{
          flex: 1,
          padding: '0 4px 2px',
          fontSize: 'var(--font-size-xs, 12px)',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          color: 'var(--color-ink-primary, #1A1A2E)',
        }}
      >
        {card.value}
      </div>
      {onRemove && (
        <button
          className="fact-card-mini__delete"
          onClick={handleRemove}
          aria-label={uiText.factCardMini.deleteTooltip}
          tabIndex={-1}
          style={{
            position: 'absolute',
            top: 2,
            right: 2,
            width: 16,
            height: 16,
            border: 'none',
            background: 'rgba(26, 26, 46, 0.6)',
            color: '#fff',
            borderRadius: '50%',
            fontSize: 10,
            lineHeight: '16px',
            textAlign: 'center',
            cursor: 'pointer',
            opacity: 0,
            transition: 'opacity 160ms',
            padding: 0,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.opacity = '1'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.opacity = '0'
          }}
        >
          ×
        </button>
      )}
    </div>
  )
}
