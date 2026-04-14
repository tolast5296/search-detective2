import { useState, useCallback, useRef } from 'react'
import type { CircleAnnotation } from '@common/game-types'

const CIRCLE_LABELS = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩']
const MAX_ANNOTATIONS = 10

interface CircleAnnotationLayerProps {
  annotations: CircleAnnotation[]
  onAdd: (annotation: CircleAnnotation) => void
  onRemove: (annotationId: string) => void
  width: number
  height: number
}

export function CircleAnnotationLayer({
  annotations,
  onAdd,
  onRemove,
  width,
  height,
}: CircleAnnotationLayerProps): JSX.Element {
  const [drawState, setDrawState] = useState<{
    startX: number
    startY: number
    currentX: number
    currentY: number
  } | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const svgRef = useRef<SVGSVGElement>(null)

  const getSvgPoint = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      const svg = svgRef.current
      if (!svg) return { x: 0, y: 0 }
      const rect = svg.getBoundingClientRect()
      return {
        x: ((e.clientX - rect.left) / rect.width) * width,
        y: ((e.clientY - rect.top) / rect.height) * height,
      }
    },
    [width, height],
  )

  const handleMouseDown = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      if (annotations.length >= MAX_ANNOTATIONS) return
      if ((e.target as SVGElement).closest('.circle-annotation__ellipse')) return
      const point = getSvgPoint(e)
      setDrawState({ startX: point.x, startY: point.y, currentX: point.x, currentY: point.y })
      setSelectedId(null)
    },
    [annotations.length, getSvgPoint],
  )

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      if (!drawState) return
      const point = getSvgPoint(e)
      setDrawState((prev) => (prev ? { ...prev, currentX: point.x, currentY: point.y } : null))
    },
    [drawState, getSvgPoint],
  )

  const handleMouseUp = useCallback(() => {
    if (!drawState) return
    const cx = (drawState.startX + drawState.currentX) / 2
    const cy = (drawState.startY + drawState.currentY) / 2
    const rx = Math.abs(drawState.currentX - drawState.startX) / 2
    const ry = Math.abs(drawState.currentY - drawState.startY) / 2

    if (rx > 5 && ry > 5) {
      const label = CIRCLE_LABELS[annotations.length] ?? `(${annotations.length + 1})`
      onAdd({
        id: `ann-${Date.now()}`,
        label,
        cx,
        cy,
        rx,
        ry,
      })
    }
    setDrawState(null)
  }, [drawState, annotations.length, onAdd])

  const handleEllipseClick = useCallback((id: string) => {
    setSelectedId((prev) => (prev === id ? null : id))
  }, [])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<SVGSVGElement>) => {
      if (e.key === 'Delete' && selectedId) {
        onRemove(selectedId)
        setSelectedId(null)
      }
    },
    [selectedId, onRemove],
  )

  const previewEllipse = drawState
    ? {
        cx: (drawState.startX + drawState.currentX) / 2,
        cy: (drawState.startY + drawState.currentY) / 2,
        rx: Math.abs(drawState.currentX - drawState.startX) / 2,
        ry: Math.abs(drawState.currentY - drawState.startY) / 2,
      }
    : null

  return (
    <svg
      ref={svgRef}
      className="circle-annotation-layer"
      viewBox={`0 0 ${width} ${height}`}
      style={{ cursor: annotations.length >= MAX_ANNOTATIONS ? 'default' : 'crosshair' }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="img"
      aria-label="丸囲みアノテーション"
    >
      {annotations.map((ann) => (
        <g
          key={ann.id}
          className="circle-annotation__ellipse"
          onClick={(e) => {
            e.stopPropagation()
            handleEllipseClick(ann.id)
          }}
        >
          <ellipse
            cx={ann.cx}
            cy={ann.cy}
            rx={ann.rx}
            ry={ann.ry}
            fill="none"
            stroke={
              selectedId === ann.id
                ? 'var(--color-semantic-error)'
                : 'var(--color-accent-shu, #C13B2C)'
            }
            strokeWidth={2}
            strokeDasharray="6 3"
            style={{ cursor: 'pointer' }}
          />
          <text
            x={ann.cx}
            y={ann.cy - ann.ry - 6}
            textAnchor="middle"
            fill="var(--color-accent-shu, #C13B2C)"
            fontSize="14"
            fontFamily="var(--font-gothic)"
          >
            {ann.label}
          </text>
        </g>
      ))}

      {previewEllipse && previewEllipse.rx > 2 && previewEllipse.ry > 2 && (
        <ellipse
          cx={previewEllipse.cx}
          cy={previewEllipse.cy}
          rx={previewEllipse.rx}
          ry={previewEllipse.ry}
          fill="none"
          stroke="var(--color-accent-ai)"
          strokeWidth={1}
          strokeDasharray="4 2"
          opacity={0.6}
        />
      )}
    </svg>
  )
}
