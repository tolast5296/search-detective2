import { useCallback } from 'react'
import type { FactCard as FactCardData } from '@common/game-types'
import uiText from '@renderer/data/board-ui-text.json'

const CATEGORY_COLORS: Record<FactCardData['category'], string> = {
  date: '#5B8C85',
  person: '#6B5B95',
  classification: '#4A6FA5',
  claim: '#C56C39',
  status: '#2E8B57',
  quote: '#8B6914',
  relation: '#7A5C58',
}

interface FactCardProps {
  card: FactCardData
  isSelected: boolean
  onSelect: (cardId: string) => void
  onDelete: (cardId: string) => void
  onDragStart: (cardId: string, e: React.PointerEvent) => void
}

export function FactCard({
  card,
  isSelected,
  onSelect,
  onDelete,
  onDragStart,
}: FactCardProps): JSX.Element {
  const color = CATEGORY_COLORS[card.category]
  const categoryLabel = uiText.factCard.categories[card.category]

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      onSelect(card.id)
      onDragStart(card.id, e)
    },
    [card.id, onSelect, onDragStart],
  )

  const handleDelete = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      onDelete(card.id)
    },
    [card.id, onDelete],
  )

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        onSelect(card.id)
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        onDelete(card.id)
      }
    },
    [card.id, onSelect, onDelete],
  )

  return (
    <div
      className={`fact-card ${isSelected ? 'fact-card--selected' : ''}`}
      style={{
        position: 'absolute',
        left: card.position.x,
        top: card.position.y,
        borderTopColor: color,
      }}
      role="listitem"
      tabIndex={0}
      aria-label={`${categoryLabel}: ${card.value}`}
      aria-selected={isSelected}
      onPointerDown={handlePointerDown}
      onKeyDown={handleKeyDown}
      title={card.value}
    >
      <div className="fact-card__header" style={{ backgroundColor: color }}>
        <span className="fact-card__category">{categoryLabel}</span>
        <button
          className="fact-card__delete"
          onClick={handleDelete}
          aria-label={uiText.factCard.deleteTooltip}
          tabIndex={-1}
        >
          ×
        </button>
      </div>
      <div className="fact-card__body">
        <span className="fact-card__value">{card.value}</span>
      </div>
    </div>
  )
}
