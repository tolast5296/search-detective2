import { describe, it, expect } from 'vitest'
import { calculateElapsedTime, formatPlaytime, addPlaytime } from './playtimeTracker'

describe('calculateElapsedTime', () => {
  it('経過秒数を正しく算出する', () => {
    const start = 1000000
    const current = 1005000 // 5秒後
    expect(calculateElapsedTime(start, current)).toBe(5)
  })

  it('ミリ秒端数を切り捨てる', () => {
    const start = 1000000
    const current = 1002999 // 2.999秒
    expect(calculateElapsedTime(start, current)).toBe(2)
  })

  it('開始時刻と現在時刻が同じ場合は0を返す', () => {
    expect(calculateElapsedTime(5000, 5000)).toBe(0)
  })

  it('currentTime < sessionStartTime の場合は0を返す（負にならない）', () => {
    expect(calculateElapsedTime(5000, 3000)).toBe(0)
  })

  it('大きな経過時間を正しく算出する（1時間）', () => {
    const start = 0
    const current = 3600000 // 1時間
    expect(calculateElapsedTime(start, current)).toBe(3600)
  })
})

describe('formatPlaytime', () => {
  it('0秒を 00:00:00 に変換する', () => {
    expect(formatPlaytime(0)).toBe('00:00:00')
  })

  it('60秒を 00:01:00 に変換する', () => {
    expect(formatPlaytime(60)).toBe('00:01:00')
  })

  it('3661秒を 01:01:01 に変換する', () => {
    expect(formatPlaytime(3661)).toBe('01:01:01')
  })

  it('59秒を 00:00:59 に変換する', () => {
    expect(formatPlaytime(59)).toBe('00:00:59')
  })

  it('3599秒を 00:59:59 に変換する', () => {
    expect(formatPlaytime(3599)).toBe('00:59:59')
  })

  it('36000秒（10時間）を 10:00:00 に変換する', () => {
    expect(formatPlaytime(36000)).toBe('10:00:00')
  })

  it('小数点以下を切り捨てる', () => {
    expect(formatPlaytime(61.9)).toBe('00:01:01')
  })

  it('負の値は 00:00:00 に変換する', () => {
    expect(formatPlaytime(-100)).toBe('00:00:00')
  })
})

describe('addPlaytime', () => {
  it('既存プレイ時間に経過時間を加算する', () => {
    expect(addPlaytime(100, 50)).toBe(150)
  })

  it('既存0に加算する', () => {
    expect(addPlaytime(0, 30)).toBe(30)
  })

  it('経過0を加算しても変わらない', () => {
    expect(addPlaytime(100, 0)).toBe(100)
  })

  it('負の経過時間は0として扱う', () => {
    expect(addPlaytime(100, -10)).toBe(100)
  })
})
