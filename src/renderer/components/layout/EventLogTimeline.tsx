import { useMemo } from 'react'
import { useGameStore } from '@renderer/stores/gameStore'
import type { EventLogEntry, SubStoryDef } from '@common/game-types'
import uiText from '@renderer/data/free-investigation-ui-text.json'

interface EventLogTimelineProps {
  subStoryDefinitions: SubStoryDef[]
}

/**
 * 事件簿タイムラインコンポーネント（game_design_spec.md §3.5.6）
 *
 * 発見したレコード・サブストーリーの時系列を縦型タイムラインで表示する。
 * 未発見サブストーリーは「???」で伏せて表示する。
 */
export function EventLogTimeline({ subStoryDefinitions }: EventLogTimelineProps): JSX.Element {
  const eventLog = useGameStore((s) => s.eventLog)
  const subStoryProgress = useGameStore((s) => s.freeInvestigation.subStoryProgress)

  const sortedEntries = useMemo(
    () => [...eventLog].sort((a, b) => b.discoveredAt - a.discoveredAt),
    [eventLog],
  )

  const subStorySummary = useMemo(() => {
    return subStoryDefinitions.map((ss) => {
      const progress = subStoryProgress[ss.id]
      return {
        id: ss.id,
        title: progress ? ss.title : uiText.timeline.unknownSubStory,
        discovered: progress?.discovered ?? 0,
        total: ss.participantRecordIds.length,
        isComplete: progress?.isComplete ?? false,
        isRevealed: !!progress,
      }
    })
  }, [subStoryDefinitions, subStoryProgress])

  return (
    <div className="event-log-timeline" style={containerStyle}>
      <h2 style={titleStyle}>{uiText.timeline.title}</h2>

      {subStorySummary.length > 0 && (
        <div style={summaryStyle}>
          {subStorySummary.map((ss) => (
            <div key={ss.id} style={subStoryCardStyle(ss.isComplete)}>
              <span style={subStoryTitleStyle}>{ss.title}</span>
              {ss.isRevealed && (
                <span style={progressStyle}>
                  {ss.discovered}/{ss.total}
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {sortedEntries.length === 0 ? (
        <p style={emptyStyle}>{uiText.timeline.emptyMessage}</p>
      ) : (
        <ol style={listStyle} role="list">
          {sortedEntries.map((entry) => (
            <TimelineEntry key={entry.id} entry={entry} />
          ))}
        </ol>
      )}
    </div>
  )
}

function TimelineEntry({ entry }: { entry: EventLogEntry }): JSX.Element {
  const typeLabel =
    entry.type === 'noise-record'
      ? uiText.timeline.noiseRecordLabel
      : uiText.timeline.subStoryCompleteLabel
  const dateStr = new Date(entry.discoveredAt).toLocaleString('ja-JP')

  return (
    <li style={entryStyle}>
      <div style={markerStyle(entry.type)} aria-hidden="true" />
      <div style={entryContentStyle}>
        <span style={entryTypeStyle}>{typeLabel}</span>
        <span style={entryLabelStyle}>{entry.label}</span>
        <time style={entryTimeStyle} dateTime={new Date(entry.discoveredAt).toISOString()}>
          {dateStr}
        </time>
      </div>
    </li>
  )
}

const containerStyle: React.CSSProperties = {
  padding: 'var(--space-4, 16px)',
  fontFamily: 'var(--font-gothic, sans-serif)',
}

const titleStyle: React.CSSProperties = {
  fontSize: 'var(--font-size-lg, 18px)',
  fontWeight: 'bold',
  color: 'var(--color-ink-primary, #1A1A2E)',
  marginBottom: 'var(--space-4, 16px)',
}

const summaryStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--space-2, 8px)',
  marginBottom: 'var(--space-4, 16px)',
}

const subStoryCardStyle = (isComplete: boolean): React.CSSProperties => ({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: 'var(--space-2, 8px) var(--space-3, 12px)',
  backgroundColor: isComplete
    ? 'var(--color-semantic-success-bg, #E8F5E9)'
    : 'var(--color-bg-surface, #FFF8ED)',
  borderRadius: 'var(--radius-button, 4px)',
  border: `1px solid ${isComplete ? 'var(--color-semantic-success, #4CAF50)' : 'var(--color-border-default, #CCC5B2)'}`,
})

const subStoryTitleStyle: React.CSSProperties = {
  fontSize: 'var(--font-size-sm, 14px)',
  color: 'var(--color-ink-primary, #1A1A2E)',
}

const progressStyle: React.CSSProperties = {
  fontSize: 'var(--font-size-xs, 12px)',
  color: 'var(--color-ink-secondary, #2B2F4A)',
}

const emptyStyle: React.CSSProperties = {
  fontSize: 'var(--font-size-sm, 14px)',
  color: 'var(--color-ink-secondary, #2B2F4A)',
  textAlign: 'center',
  padding: 'var(--space-5, 24px) 0',
}

const listStyle: React.CSSProperties = {
  listStyle: 'none',
  padding: 0,
  margin: 0,
  position: 'relative',
}

const entryStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 'var(--space-3, 12px)',
  paddingBottom: 'var(--space-4, 16px)',
  position: 'relative',
}

const markerStyle = (type: EventLogEntry['type']): React.CSSProperties => ({
  width: 12,
  height: 12,
  borderRadius: '50%',
  backgroundColor:
    type === 'sub-story-complete'
      ? 'var(--color-accent-ai, #6D6EB5)'
      : 'var(--color-accent-shu, #C04831)',
  flexShrink: 0,
  marginTop: 4,
})

const entryContentStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--space-1, 4px)',
}

const entryTypeStyle: React.CSSProperties = {
  fontSize: 'var(--font-size-xs, 12px)',
  color: 'var(--color-ink-secondary, #2B2F4A)',
  fontWeight: 'bold',
}

const entryLabelStyle: React.CSSProperties = {
  fontSize: 'var(--font-size-sm, 14px)',
  color: 'var(--color-ink-primary, #1A1A2E)',
}

const entryTimeStyle: React.CSSProperties = {
  fontSize: 'var(--font-size-xs, 12px)',
  color: 'var(--color-ink-tertiary, #8E8E93)',
}
