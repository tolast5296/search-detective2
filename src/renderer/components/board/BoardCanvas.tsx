import { useRef, useState, useCallback } from 'react'
import type { FactCard as FactCardData, Connection } from '@common/game-types'
import { FactCard } from '@renderer/components/board/FactCard'
import { ConnectionLine } from '@renderer/components/board/ConnectionLine'
import { snapToGrid } from '@renderer/logic/investigationBoard'

const CANVAS_SIZE = 2000

interface BoardCanvasProps {
  cards: FactCardData[]
  connections: Connection[]
  onCardSelect: (cardId: string) => void
  onCardDragEnd: (cardId: string, position: { x: number; y: number }) => void
  onCardDelete: (cardId: string) => void
  onConnectionCreate: (fromCardId: string, toCardId: string) => void
  onConnectionDelete: (connectionId: string) => void
  isReadOnly: boolean
}

interface DragState {
  cardId: string
  startX: number
  startY: number
  cardStartX: number
  cardStartY: number
}

export function BoardCanvas({
  cards,
  connections,
  onCardSelect,
  onCardDragEnd,
  onCardDelete,
  onConnectionCreate,
  onConnectionDelete,
  isReadOnly,
}: BoardCanvasProps): JSX.Element {
  const canvasRef = useRef<HTMLDivElement>(null)
  const [dragState, setDragState] = useState<DragState | null>(null)
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number } | null>(null)
  const lastSelectedRef = useRef<string | null>(null)

  const handleDragStart = useCallback(
    (cardId: string, e: React.PointerEvent) => {
      if (isReadOnly) return
      const card = cards.find((c) => c.id === cardId)
      if (!card) return

      // Shift+クリックで接続線作成
      if (e.shiftKey && lastSelectedRef.current && lastSelectedRef.current !== cardId) {
        onConnectionCreate(lastSelectedRef.current, cardId)
        return
      }
      lastSelectedRef.current = cardId

      setDragState({
        cardId,
        startX: e.clientX,
        startY: e.clientY,
        cardStartX: card.position.x,
        cardStartY: card.position.y,
      })
      ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
    },
    [cards, isReadOnly, onConnectionCreate],
  )

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!dragState) return
      const dx = e.clientX - dragState.startX
      const dy = e.clientY - dragState.startY
      setDragOffset({
        x: dragState.cardStartX + dx,
        y: dragState.cardStartY + dy,
      })
    },
    [dragState],
  )

  const handlePointerUp = useCallback(() => {
    if (!dragState) return
    if (dragOffset) {
      const snapped = snapToGrid(
        Math.max(0, Math.min(dragOffset.x, CANVAS_SIZE - 200)),
        Math.max(0, Math.min(dragOffset.y, CANVAS_SIZE - 80)),
      )
      onCardDragEnd(dragState.cardId, snapped)
    }
    setDragState(null)
    setDragOffset(null)
  }, [dragState, dragOffset, onCardDragEnd])

  const getCardPosition = (card: FactCardData): { x: number; y: number } => {
    if (dragState?.cardId === card.id && dragOffset) {
      return dragOffset
    }
    return card.position
  }

  return (
    <div
      ref={canvasRef}
      className="board-canvas"
      style={{ width: CANVAS_SIZE, height: CANVAS_SIZE, position: 'relative' }}
      role="list"
      aria-label="調査ボードキャンバス"
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      <svg
        className="board-canvas__connections"
        width={CANVAS_SIZE}
        height={CANVAS_SIZE}
        style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
      >
        {connections.map((conn) => (
          <ConnectionLine
            key={conn.id}
            connection={conn}
            cards={cards.map((c) => ({ ...c, position: getCardPosition(c) }))}
            onDelete={onConnectionDelete}
          />
        ))}
      </svg>
      {cards.map((card) => {
        const pos = getCardPosition(card)
        return (
          <FactCard
            key={card.id}
            card={{ ...card, position: pos }}
            isSelected={card.isSelected}
            onSelect={onCardSelect}
            onDelete={onCardDelete}
            onDragStart={handleDragStart}
          />
        )
      })}
    </div>
  )
}
