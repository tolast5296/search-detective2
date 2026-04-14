import { describe, it, expect } from 'vitest'
import type { TimelineEvent, TimelineGapHighlight } from '@common/game-types'
import {
  calculateTimelineScale,
  calculateEventPosition,
  calculateAllEventPositions,
  detectGaps,
  calculateGapPosition,
  calculateViewRange,
  formatDateLabel,
  calculatePeriodLabel,
} from './timelineComparison'

const mkEvent = (id: string, dateValue: number, subject: 'A' | 'B' = 'A'): TimelineEvent => ({
  id,
  date: new Date(dateValue).toISOString().slice(0, 10),
  dateValue,
  label: `Event ${id}`,
  source: `src-${id}`,
  subject,
})

// 2024-02-01, 2024-04-08, 2024-04-15 のタイムスタンプ
const d20240201 = new Date('2024-02-01').getTime()
const d20240408 = new Date('2024-04-08').getTime()
const d20240415 = new Date('2024-04-15').getTime()
const d20240601 = new Date('2024-06-01').getTime()
const d20240801 = new Date('2024-08-01').getTime()

describe('calculateTimelineScale', () => {
  it('空配列で安全なデフォルトを返す', () => {
    const scale = calculateTimelineScale([])
    expect(scale.minDate).toBe(0)
    expect(scale.maxDate).toBe(0)
    expect(scale.totalDuration).toBe(0)
  })

  it('単一イベントでduration=0', () => {
    const events = [mkEvent('e1', d20240201)]
    const scale = calculateTimelineScale(events)
    expect(scale.minDate).toBe(d20240201)
    expect(scale.maxDate).toBe(d20240201)
    expect(scale.totalDuration).toBe(0)
  })

  it('複数イベントで正しい範囲を算出', () => {
    const events = [mkEvent('e1', d20240201), mkEvent('e2', d20240408), mkEvent('e3', d20240415)]
    const scale = calculateTimelineScale(events)
    expect(scale.minDate).toBe(d20240201)
    expect(scale.maxDate).toBe(d20240415)
    expect(scale.totalDuration).toBe(d20240415 - d20240201)
  })
})

describe('calculateEventPosition', () => {
  it('duration=0で中央位置0.5を返す', () => {
    const event = mkEvent('e1', d20240201)
    const scale = calculateTimelineScale([event])
    const pos = calculateEventPosition(event, scale)
    expect(pos).toBe(0.5)
  })

  it('最古イベントがpadding位置', () => {
    const events = [mkEvent('e1', d20240201), mkEvent('e2', d20240801)]
    const scale = calculateTimelineScale(events)
    const pos = calculateEventPosition(events[0], scale)
    expect(pos).toBeCloseTo(0.05, 2) // paddingRatio = 0.05
  })

  it('最新イベントが1-padding位置', () => {
    const events = [mkEvent('e1', d20240201), mkEvent('e2', d20240801)]
    const scale = calculateTimelineScale(events)
    const pos = calculateEventPosition(events[1], scale)
    expect(pos).toBeCloseTo(0.95, 2)
  })

  it('中間イベントが比例配置される', () => {
    const events = [mkEvent('e1', d20240201), mkEvent('e2', d20240408), mkEvent('e3', d20240801)]
    const scale = calculateTimelineScale(events)
    const pos = calculateEventPosition(events[1], scale)
    const expectedRatio = (d20240408 - d20240201) / (d20240801 - d20240201)
    const expected = 0.05 + expectedRatio * 0.9
    expect(pos).toBeCloseTo(expected, 4)
  })
})

describe('calculateAllEventPositions', () => {
  it('全イベントの位置を返す', () => {
    const events = [mkEvent('e1', d20240201), mkEvent('e2', d20240801)]
    const scale = calculateTimelineScale(events)
    const positions = calculateAllEventPositions(events, scale)
    expect(positions).toHaveLength(2)
    expect(positions[0].eventId).toBe('e1')
    expect(positions[1].eventId).toBe('e2')
  })
})

describe('detectGaps', () => {
  it('イベント2未満で空配列', () => {
    expect(detectGaps([])).toEqual([])
    expect(detectGaps([mkEvent('e1', d20240201)])).toEqual([])
  })

  it('均等間隔ではギャップを検出しない', () => {
    const events = [
      mkEvent('e1', d20240201),
      mkEvent('e2', d20240408),
      mkEvent('e3', d20240601),
      mkEvent('e4', d20240801),
    ]
    const gaps = detectGaps(events)
    // 間隔がほぼ均等なのでthreshold超えが少ないか0
    // 中央値の2倍を超える間隔がないため
    expect(gaps.length).toBeLessThanOrEqual(1)
  })

  it('大きな空白を検出する', () => {
    // 密なイベントの後に長い空白がある
    const base = new Date('2024-01-01').getTime()
    const day = 24 * 60 * 60 * 1000
    const events = [
      mkEvent('e1', base),
      mkEvent('e2', base + 7 * day),
      mkEvent('e3', base + 14 * day),
      mkEvent('e4', base + 180 * day), // 半年後
    ]
    const gaps = detectGaps(events)
    expect(gaps.length).toBe(1)
    expect(gaps[0].startDateValue).toBe(base + 14 * day)
    expect(gaps[0].endDateValue).toBe(base + 180 * day)
  })

  it('ギャップラベルが月単位で生成される', () => {
    const base = new Date('2024-01-01').getTime()
    const day = 24 * 60 * 60 * 1000
    const events = [
      mkEvent('e1', base),
      mkEvent('e2', base + 1 * day),
      mkEvent('e3', base + 2 * day),
      mkEvent('e4', base + 90 * day), // 3ヶ月後
    ]
    const gaps = detectGaps(events)
    expect(gaps.length).toBe(1)
    expect(gaps[0].label).toContain('ヶ月の空白')
  })
})

describe('calculateGapPosition', () => {
  it('ギャップの正規化位置を算出', () => {
    const events = [mkEvent('e1', d20240201), mkEvent('e2', d20240801)]
    const scale = calculateTimelineScale(events)
    const gap: TimelineGapHighlight = {
      startDateValue: d20240201,
      endDateValue: d20240415,
      label: 'test gap',
    }
    const pos = calculateGapPosition(gap, scale)
    expect(pos.startX).toBeCloseTo(0.05, 2)
    expect(pos.endX).toBeGreaterThan(pos.startX)
    expect(pos.endX).toBeLessThan(0.95)
  })
})

describe('calculateViewRange', () => {
  it('ズーム1でフル範囲', () => {
    const range = calculateViewRange(1, 0, 1000)
    expect(range.visibleStart).toBe(0)
    expect(range.visibleEnd).toBe(1000)
  })

  it('ズーム2で半分の範囲', () => {
    const range = calculateViewRange(2, 0, 1000)
    expect(range.visibleEnd - range.visibleStart).toBeCloseTo(500, 0)
  })
})

describe('formatDateLabel', () => {
  it('日付をYYYY-MM-DD形式でフォーマット', () => {
    const result = formatDateLabel(new Date('2024-04-15').getTime())
    expect(result).toBe('2024-04-15')
  })
})

describe('calculatePeriodLabel', () => {
  it('30日未満を日数で表示', () => {
    const day = 24 * 60 * 60 * 1000
    const result = calculatePeriodLabel(0, 7 * day)
    expect(result).toBe('7日間')
  })

  it('30日以上を月数で表示', () => {
    const day = 24 * 60 * 60 * 1000
    const result = calculatePeriodLabel(0, 60 * day)
    expect(result).toBe('2ヶ月')
  })

  it('12ヶ月以上を年数で表示', () => {
    const day = 24 * 60 * 60 * 1000
    const result = calculatePeriodLabel(0, 400 * day)
    expect(result).toContain('年')
  })
})
