import { describe, it, expect, beforeEach } from 'vitest'
import {
  computeFinalZoom,
  getUserZoomOffset,
  zoomIn,
  zoomOut,
  resetUserZoom,
  ZOOM_STEP,
} from './zoom-state'
import { calculateZoomFactor } from './zoom-calculator'

beforeEach(() => {
  resetUserZoom()
})

// ===== getUserZoomOffset =====

describe('getUserZoomOffset', () => {
  it('初期状態でオフセットが 0', () => {
    expect(getUserZoomOffset()).toBe(0)
  })
})

// ===== computeFinalZoom =====

describe('computeFinalZoom', () => {
  it('オフセット 0 で calculateZoomFactor と同値を返す', () => {
    expect(computeFinalZoom(1920)).toBe(calculateZoomFactor(1920))
    expect(computeFinalZoom(1280)).toBe(calculateZoomFactor(1280))
    expect(computeFinalZoom(1440)).toBe(calculateZoomFactor(1440))
  })

  it('オフセット加算後の値を返す', () => {
    zoomIn() // +0.1
    zoomIn() // +0.2
    // 1920px → autoZoom=1.0, offset=0.2 → final=1.2
    expect(computeFinalZoom(1920)).toBeCloseTo(1.2, 5)
  })

  it('オフセット減算後の値を返す', () => {
    zoomOut() // -0.1
    // 1920px → autoZoom=1.0, offset=-0.1 → final=0.9
    expect(computeFinalZoom(1920)).toBeCloseTo(0.9, 5)
  })

  it('最終値が MIN_ZOOM(0.5) 未満にならない', () => {
    // 1280px → autoZoom≒0.667
    for (let i = 0; i < 5; i++) zoomOut() // offset=-0.5
    expect(computeFinalZoom(1280)).toBe(0.5)
  })

  it('最終値が MAX_ZOOM(4.0) を超えない', () => {
    // 3840px → autoZoom=2.0
    for (let i = 0; i < 30; i++) zoomIn() // offset=3.0
    expect(computeFinalZoom(3840)).toBe(4.0)
  })

  it('リサイズ後もオフセットが維持される', () => {
    zoomIn() // +0.1
    const at1440 = computeFinalZoom(1440) // autoZoom=0.75, final=0.85
    const at1920 = computeFinalZoom(1920) // autoZoom=1.0, final=1.1
    expect(at1440).toBeCloseTo(0.85, 5)
    expect(at1920).toBeCloseTo(1.1, 5)
  })
})

// ===== zoomIn / zoomOut =====

describe('zoomIn', () => {
  it('オフセットが ZOOM_STEP 分増加する', () => {
    zoomIn()
    expect(getUserZoomOffset()).toBe(ZOOM_STEP)
  })

  it('3 回呼ぶと 0.3 になる（浮動小数点誤差なし）', () => {
    zoomIn()
    zoomIn()
    zoomIn()
    expect(getUserZoomOffset()).toBe(0.3)
  })
})

describe('zoomOut', () => {
  it('オフセットが ZOOM_STEP 分減少する', () => {
    zoomOut()
    expect(getUserZoomOffset()).toBe(-ZOOM_STEP)
  })

  it('3 回呼ぶと -0.3 になる（浮動小数点誤差なし）', () => {
    zoomOut()
    zoomOut()
    zoomOut()
    expect(getUserZoomOffset()).toBe(-0.3)
  })
})

// ===== resetUserZoom =====

describe('resetUserZoom', () => {
  it('zoomIn 後にリセットすると 0 に戻る', () => {
    zoomIn()
    zoomIn()
    resetUserZoom()
    expect(getUserZoomOffset()).toBe(0)
  })

  it('zoomOut 後にリセットすると 0 に戻る', () => {
    zoomOut()
    resetUserZoom()
    expect(getUserZoomOffset()).toBe(0)
  })

  it('リセット後の computeFinalZoom が autoZoom と一致する', () => {
    zoomIn()
    zoomIn()
    resetUserZoom()
    expect(computeFinalZoom(1920)).toBe(calculateZoomFactor(1920))
  })
})
