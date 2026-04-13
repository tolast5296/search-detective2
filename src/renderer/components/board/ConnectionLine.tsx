import type { Connection, FactCard } from '@common/game-types'

interface ConnectionLineProps {
  connection: Connection
  cards: FactCard[]
  onDelete: (connectionId: string) => void
}

const CARD_WIDTH = 200
const CARD_HEIGHT = 80

export function ConnectionLine({
  connection,
  cards,
  onDelete,
}: ConnectionLineProps): JSX.Element | null {
  const fromCard = cards.find((c) => c.id === connection.fromCardId)
  const toCard = cards.find((c) => c.id === connection.toCardId)

  if (!fromCard || !toCard) return null

  const x1 = fromCard.position.x + CARD_WIDTH / 2
  const y1 = fromCard.position.y + CARD_HEIGHT / 2
  const x2 = toCard.position.x + CARD_WIDTH / 2
  const y2 = toCard.position.y + CARD_HEIGHT / 2
  const midX = (x1 + x2) / 2
  const midY = (y1 + y2) / 2

  return (
    <g className="connection-line" role="img" aria-label={connection.label || '接続線'}>
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke="var(--color-ink-secondary, #666)"
        strokeWidth={1.5}
        strokeDasharray="4 2"
      />
      {connection.label && (
        <text
          x={midX}
          y={midY - 6}
          textAnchor="middle"
          fontSize={12}
          fill="var(--color-ink-secondary, #666)"
        >
          {connection.label}
        </text>
      )}
      <circle
        cx={midX}
        cy={midY + 8}
        r={6}
        fill="transparent"
        stroke="transparent"
        className="connection-line__delete-target"
        cursor="pointer"
        onClick={() => onDelete(connection.id)}
      >
        <title>接続線を削除</title>
      </circle>
    </g>
  )
}
