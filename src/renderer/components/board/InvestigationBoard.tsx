import { useCallback } from 'react'
import { useGameStore } from '@renderer/stores/gameStore'
import { BoardCanvas } from '@renderer/components/board/BoardCanvas'
import { Button } from '@renderer/components/common/Button'
import uiText from '@renderer/data/board-ui-text.json'

export function InvestigationBoard(): JSX.Element {
  const factCards = useGameStore((s) => s.investigationBoard.factCards)
  const connections = useGameStore((s) => s.investigationBoard.connections)
  const isReadOnly = useGameStore((s) => s.investigationBoard.isReadOnly)
  const isCollapsed = useGameStore((s) => s.investigationBoard.isCollapsed)
  const toggleBoardCollapse = useGameStore((s) => s.toggleBoardCollapse)
  const updateCardPosition = useGameStore((s) => s.updateCardPosition)
  const removeFactCard = useGameStore((s) => s.removeFactCard)
  const addConnection = useGameStore((s) => s.addConnection)
  const removeConnection = useGameStore((s) => s.removeConnection)

  const handleCardSelect = useCallback((cardId: string) => {
    const { investigationBoard } = useGameStore.getState()
    const updatedCards = investigationBoard.factCards.map((c) => ({
      ...c,
      isSelected: c.id === cardId ? !c.isSelected : c.isSelected,
    }))
    useGameStore.setState({
      investigationBoard: { ...investigationBoard, factCards: updatedCards },
    })
  }, [])

  const handleConnectionCreate = useCallback(
    (fromCardId: string, toCardId: string) => {
      addConnection(fromCardId, toCardId)
    },
    [addConnection],
  )

  if (isCollapsed) {
    return (
      <div
        className="investigation-board investigation-board--collapsed"
        role="region"
        aria-label={uiText.header.title}
      >
        <button
          className="investigation-board__tab"
          onClick={toggleBoardCollapse}
          aria-label={uiText.header.expand}
        >
          <span className="investigation-board__tab-icon">📋</span>
          <span className="investigation-board__count">{factCards.length}</span>
        </button>
      </div>
    )
  }

  return (
    <div className="investigation-board" role="region" aria-label={uiText.header.title}>
      <div className="investigation-board__header">
        <h2 className="investigation-board__title">{uiText.header.title}</h2>
        <span className="investigation-board__count">
          {factCards.length}
          {uiText.header.cardCount}
        </span>
        <Button variant="ghost" onClick={toggleBoardCollapse} aria-label={uiText.header.collapse}>
          ▶
        </Button>
      </div>
      <div className="investigation-board__canvas-wrapper">
        {factCards.length === 0 ? (
          <p className="investigation-board__empty">{uiText.emptyState}</p>
        ) : (
          <BoardCanvas
            cards={factCards}
            connections={connections}
            onCardSelect={handleCardSelect}
            onCardDragEnd={updateCardPosition}
            onCardDelete={removeFactCard}
            onConnectionCreate={handleConnectionCreate}
            onConnectionDelete={removeConnection}
            isReadOnly={isReadOnly}
          />
        )}
      </div>
    </div>
  )
}
