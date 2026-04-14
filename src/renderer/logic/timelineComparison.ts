import type { TimelineEvent, TimelineGapHighlight } from '@common/game-types'

/** タイムラインスケール情報 */
export interface TimelineScale {
  minDate: number
  maxDate: number
  totalDuration: number
  paddingRatio: number
}

/** イベントの表示位置（0〜1 正規化） */
export interface EventPosition {
  eventId: string
  normalizedX: number
}

/** 検出された空白期間 */
export interface DetectedGap {
  startDateValue: number
  endDateValue: number
  durationMs: number
  label: string
}

/**
 * タイムラインイベント配列から表示スケールを算出する
 * （cross_reference_view.md §4.3: 日付間の実際の時間差に比例した配置）
 */
export function calculateTimelineScale(events: TimelineEvent[]): TimelineScale {
  if (events.length === 0) {
    return { minDate: 0, maxDate: 0, totalDuration: 0, paddingRatio: 0.05 }
  }

  const dates = events.map((e) => e.dateValue)
  const minDate = Math.min(...dates)
  const maxDate = Math.max(...dates)
  const totalDuration = maxDate - minDate

  return {
    minDate,
    maxDate,
    totalDuration,
    paddingRatio: 0.05,
  }
}

/**
 * イベントのタイムライン上での正規化位置（0〜1）を算出する
 * （cross_reference_view.md §4.3: 日付間の実際の時間差に比例した配置）
 */
export function calculateEventPosition(event: TimelineEvent, scale: TimelineScale): number {
  if (scale.totalDuration === 0) return 0.5

  const padding = scale.paddingRatio
  const usable = 1 - 2 * padding
  const ratio = (event.dateValue - scale.minDate) / scale.totalDuration
  return padding + ratio * usable
}

/**
 * 全イベントの表示位置を一括算出する
 */
export function calculateAllEventPositions(
  events: TimelineEvent[],
  scale: TimelineScale,
): EventPosition[] {
  return events.map((event) => ({
    eventId: event.id,
    normalizedX: calculateEventPosition(event, scale),
  }))
}

/**
 * イベント間の間隔を分析し、異常に長い空白期間を検出する
 * （cross_reference_view.md §4.3: 注目期間をハイライト）
 *
 * しきい値: 全間隔の中央値の2倍以上を「空白」と判定
 */
export function detectGaps(events: TimelineEvent[], thresholdFactor: number = 2.0): DetectedGap[] {
  if (events.length < 2) return []

  const sorted = [...events].sort((a, b) => a.dateValue - b.dateValue)

  const intervals: { start: number; end: number; duration: number }[] = []
  for (let i = 0; i < sorted.length - 1; i++) {
    intervals.push({
      start: sorted[i].dateValue,
      end: sorted[i + 1].dateValue,
      duration: sorted[i + 1].dateValue - sorted[i].dateValue,
    })
  }

  if (intervals.length === 0) return []

  const durations = intervals.map((iv) => iv.duration).sort((a, b) => a - b)
  const median = durations[Math.floor(durations.length / 2)]
  const threshold = median * thresholdFactor

  return intervals
    .filter((iv) => iv.duration >= threshold && iv.duration > 0)
    .map((iv) => {
      const days = Math.round(iv.duration / (1000 * 60 * 60 * 24))
      const months = Math.round(days / 30)
      const label = months >= 2 ? `${months}ヶ月の空白` : `${days}日間の空白`
      return {
        startDateValue: iv.start,
        endDateValue: iv.end,
        durationMs: iv.duration,
        label,
      }
    })
}

/**
 * 空白期間ハイライトの正規化位置を算出する
 */
export function calculateGapPosition(
  gap: TimelineGapHighlight | DetectedGap,
  scale: TimelineScale,
): { startX: number; endX: number } {
  if (scale.totalDuration === 0) return { startX: 0, endX: 1 }

  const padding = scale.paddingRatio
  const usable = 1 - 2 * padding
  const startVal = 'startDateValue' in gap ? gap.startDateValue : gap.startDateValue
  const endVal = 'endDateValue' in gap ? gap.endDateValue : gap.endDateValue

  return {
    startX: padding + ((startVal - scale.minDate) / scale.totalDuration) * usable,
    endX: padding + ((endVal - scale.minDate) / scale.totalDuration) * usable,
  }
}

/**
 * ズームレベルに基づいて表示範囲を算出する
 */
export function calculateViewRange(
  zoomLevel: number,
  panOffset: number,
  totalDuration: number,
): { visibleStart: number; visibleEnd: number } {
  const visibleDuration = totalDuration / zoomLevel
  const center = totalDuration / 2 + panOffset
  return {
    visibleStart: Math.max(0, center - visibleDuration / 2),
    visibleEnd: Math.min(totalDuration, center + visibleDuration / 2),
  }
}

/**
 * 日付値をフォーマットされた文字列に変換する
 */
export function formatDateLabel(dateValue: number): string {
  const date = new Date(dateValue)
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/**
 * 2つのイベント間の期間を計算し表示ラベルを返す
 */
export function calculatePeriodLabel(startDateValue: number, endDateValue: number): string {
  const diffMs = Math.abs(endDateValue - startDateValue)
  const days = Math.round(diffMs / (1000 * 60 * 60 * 24))
  if (days < 30) return `${days}日間`
  const months = Math.round(days / 30)
  if (months < 12) return `${months}ヶ月`
  const years = Math.round(months / 12)
  return `約${years}年`
}
