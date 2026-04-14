import { useState, useCallback, useMemo, useRef, useEffect } from 'react'
import type {
  TimelineEvent,
  TimelineGapHighlight,
  ComparisonAnswer,
  CrossReferenceRow,
} from '@common/game-types'
import { ComparisonTable } from '@renderer/components/reasoning/ComparisonTable'
import {
  calculateTimelineScale,
  calculateEventPosition,
  calculateGapPosition,
  calculatePeriodLabel,
} from '@renderer/logic/timelineComparison'
import './TimelineComparisonView.css'

interface TimelineComparisonViewProps {
  leftLabel: string
  rightLabel: string
  timelineEvents: TimelineEvent[]
  gapHighlights: TimelineGapHighlight[]
  rows: CrossReferenceRow[]
  judgments: Map<string, ComparisonAnswer>
  consecutiveErrors: Map<string, number>
  onJudge: (rowId: string, judgment: ComparisonAnswer) => void
}

interface ConnectionLine {
  id: string
  fromEvent: TimelineEvent
  toEvent: TimelineEvent
}

const TIMELINE_HEIGHT = 200
const TIMELINE_PADDING_TOP = 40
const NODE_RADIUS = 6
const TRACK_A_Y = TIMELINE_PADDING_TOP + 40
const TRACK_B_Y = TIMELINE_PADDING_TOP + 120

export function TimelineComparisonView({
  leftLabel,
  rightLabel,
  timelineEvents,
  gapHighlights,
  rows,
  judgments,
  consecutiveErrors,
  onJudge,
}: TimelineComparisonViewProps): JSX.Element {
  const svgRef = useRef<SVGSVGElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [hoveredEventId, setHoveredEventId] = useState<string | null>(null)
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null)
  const [connections, setConnections] = useState<ConnectionLine[]>([])
  const [zoomLevel, setZoomLevel] = useState(1)
  const [panOffset, setPanOffset] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [dragStartX, setDragStartX] = useState(0)
  const [dragStartPan, setDragStartPan] = useState(0)
  const [focusedIndex, setFocusedIndex] = useState(-1)

  const scale = useMemo(() => calculateTimelineScale(timelineEvents), [timelineEvents])

  const sortedEvents = useMemo(
    () => [...timelineEvents].sort((a, b) => a.dateValue - b.dateValue),
    [timelineEvents],
  )

  const svgWidth = useMemo(() => {
    const container = containerRef.current
    return container ? container.clientWidth : 800
  }, [])

  const getEventX = useCallback(
    (event: TimelineEvent): number => {
      const normalized = calculateEventPosition(event, scale)
      const baseX = normalized * svgWidth
      return (baseX - svgWidth / 2) * zoomLevel + svgWidth / 2 + panOffset
    },
    [scale, svgWidth, zoomLevel, panOffset],
  )

  const getEventY = useCallback((event: TimelineEvent): number => {
    return event.subject === 'A' ? TRACK_A_Y : TRACK_B_Y
  }, [])

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault()
    const delta = e.deltaY > 0 ? -0.1 : 0.1
    setZoomLevel((prev) => Math.max(1, Math.min(5, prev + delta)))
  }, [])

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (e.button !== 0) return
      setIsDragging(true)
      setDragStartX(e.clientX)
      setDragStartPan(panOffset)
    },
    [panOffset],
  )

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isDragging) return
      const dx = e.clientX - dragStartX
      setPanOffset(dragStartPan + dx)
    },
    [isDragging, dragStartX, dragStartPan],
  )

  const handleMouseUp = useCallback(() => {
    setIsDragging(false)
  }, [])

  const handleEventClick = useCallback(
    (event: TimelineEvent) => {
      if (selectedEventId === null) {
        setSelectedEventId(event.id)
      } else if (selectedEventId === event.id) {
        setSelectedEventId(null)
      } else {
        const fromEvent = timelineEvents.find((e) => e.id === selectedEventId)
        if (fromEvent) {
          const connectionId = `conn-${fromEvent.id}-${event.id}`
          setConnections((prev) => {
            const exists = prev.some((c) => c.id === connectionId)
            if (exists) return prev.filter((c) => c.id !== connectionId)
            return [...prev, { id: connectionId, fromEvent, toEvent: event }]
          })
        }
        setSelectedEventId(null)
      }
    },
    [selectedEventId, timelineEvents],
  )

  // キーボードナビゲーション
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent): void => {
      if (sortedEvents.length === 0) return

      if (e.key === 'ArrowRight') {
        e.preventDefault()
        setFocusedIndex((prev) => Math.min(prev + 1, sortedEvents.length - 1))
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        setFocusedIndex((prev) => Math.max(prev - 1, 0))
      } else if (e.key === 'Enter' && focusedIndex >= 0) {
        e.preventDefault()
        handleEventClick(sortedEvents[focusedIndex])
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [sortedEvents, focusedIndex, handleEventClick])

  // 時間軸の目盛りラベル
  const axisLabels = useMemo(() => {
    if (sortedEvents.length === 0) return []
    return sortedEvents.map((event) => ({
      x: calculateEventPosition(event, scale),
      label: event.date,
    }))
  }, [sortedEvents, scale])

  return (
    <div className="timeline-comparison">
      {/* タイムライン領域（上部60%） */}
      <div className="timeline-comparison__timeline-area" ref={containerRef}>
        {/* 凡例 */}
        <div className="timeline-comparison__legend">
          <span className="timeline-comparison__legend-item timeline-comparison__legend-item--a">
            ● {leftLabel}
          </span>
          <span className="timeline-comparison__legend-item timeline-comparison__legend-item--b">
            ● {rightLabel}
          </span>
        </div>

        <svg
          ref={svgRef}
          className="timeline-comparison__svg"
          width="100%"
          height={TIMELINE_HEIGHT}
          onWheel={handleWheel}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          role="list"
          aria-label="タイムライン対比"
        >
          {/* 時間軸線 */}
          <line
            x1="5%"
            y1={(TRACK_A_Y + TRACK_B_Y) / 2}
            x2="95%"
            y2={(TRACK_A_Y + TRACK_B_Y) / 2}
            className="timeline-comparison__axis"
          />

          {/* 空白期間ハイライト */}
          {gapHighlights.map((gap, i) => {
            const pos = calculateGapPosition(gap, scale)
            const x1 = (pos.startX - 0.5) * zoomLevel * 100 + 50 + (panOffset / svgWidth) * 100
            const x2 = (pos.endX - 0.5) * zoomLevel * 100 + 50 + (panOffset / svgWidth) * 100
            return (
              <g key={`gap-${i}`}>
                <rect
                  x={`${x1}%`}
                  y={TIMELINE_PADDING_TOP}
                  width={`${x2 - x1}%`}
                  height={TIMELINE_HEIGHT - TIMELINE_PADDING_TOP - 10}
                  className="timeline-comparison__gap-rect"
                />
                <text
                  x={`${(x1 + x2) / 2}%`}
                  y={(TRACK_A_Y + TRACK_B_Y) / 2 + 4}
                  className="timeline-comparison__gap-label"
                >
                  {gap.label}
                </text>
              </g>
            )
          })}

          {/* 接続線 */}
          {connections.map((conn) => {
            const x1 = getEventX(conn.fromEvent)
            const y1 = getEventY(conn.fromEvent)
            const x2 = getEventX(conn.toEvent)
            const y2 = getEventY(conn.toEvent)
            const midX = (x1 + x2) / 2
            const midY = (y1 + y2) / 2
            return (
              <g key={conn.id}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  className="timeline-comparison__connection"
                  markerEnd="url(#arrowhead)"
                />
                <text x={midX} y={midY - 8} className="timeline-comparison__period-label">
                  {calculatePeriodLabel(conn.fromEvent.dateValue, conn.toEvent.dateValue)}
                </text>
              </g>
            )
          })}

          {/* 矢印マーカー定義 */}
          <defs>
            <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
              <polygon points="0 0, 8 3, 0 6" className="timeline-comparison__arrow" />
            </marker>
          </defs>

          {/* イベントノード */}
          {sortedEvents.map((event, index) => {
            const x = getEventX(event)
            const y = getEventY(event)
            const isHovered = hoveredEventId === event.id
            const isSelected = selectedEventId === event.id
            const isFocused = focusedIndex === index

            return (
              <g
                key={event.id}
                role="listitem"
                aria-label={`${event.date}: ${event.label}`}
                className="timeline-comparison__event-group"
              >
                {/* ノード */}
                <circle
                  cx={x}
                  cy={y}
                  r={isHovered || isSelected || isFocused ? NODE_RADIUS + 2 : NODE_RADIUS}
                  className={`timeline-comparison__node timeline-comparison__node--${event.subject.toLowerCase()} ${isSelected ? 'timeline-comparison__node--selected' : ''} ${isFocused ? 'timeline-comparison__node--focused' : ''}`}
                  onMouseEnter={() => setHoveredEventId(event.id)}
                  onMouseLeave={() => setHoveredEventId(null)}
                  onClick={() => handleEventClick(event)}
                />

                {/* 日付ラベル（軸上） */}
                <text
                  x={x}
                  y={TIMELINE_PADDING_TOP + 16}
                  className="timeline-comparison__date-label"
                >
                  {event.date}
                </text>

                {/* イベントラベル（ノード下） */}
                <text x={x} y={y + NODE_RADIUS + 16} className="timeline-comparison__event-label">
                  {event.label}
                </text>
                <text x={x} y={y + NODE_RADIUS + 30} className="timeline-comparison__source-label">
                  ({event.source})
                </text>

                {/* ツールチップ */}
                {isHovered && (
                  <g className="timeline-comparison__tooltip-group">
                    <rect
                      x={x - 80}
                      y={y - 60}
                      width={160}
                      height={44}
                      rx={4}
                      className="timeline-comparison__tooltip-bg"
                    />
                    <text x={x} y={y - 42} className="timeline-comparison__tooltip-text">
                      {event.date}
                    </text>
                    <text x={x} y={y - 26} className="timeline-comparison__tooltip-text">
                      {event.label} ({event.source})
                    </text>
                  </g>
                )}
              </g>
            )
          })}

          {/* 軸ラベルの目盛り線 */}
          {axisLabels.map((al, i) => {
            const x = (al.x - 0.5) * zoomLevel * 100 + 50 + (panOffset / svgWidth) * 100
            return (
              <line
                key={`tick-${i}`}
                x1={`${x}%`}
                y1={(TRACK_A_Y + TRACK_B_Y) / 2 - 4}
                x2={`${x}%`}
                y2={(TRACK_A_Y + TRACK_B_Y) / 2 + 4}
                className="timeline-comparison__tick"
              />
            )
          })}
        </svg>
      </div>

      {/* 判定行テーブル（下部40%） */}
      <div className="timeline-comparison__table-area">
        <ComparisonTable
          leftLabel={leftLabel}
          rightLabel={rightLabel}
          rows={rows}
          judgments={judgments}
          consecutiveErrors={consecutiveErrors}
          onJudge={onJudge}
        />
      </div>
    </div>
  )
}
