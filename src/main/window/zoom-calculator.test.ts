import { describe, it, expect } from 'vitest'
import { calculateZoomFactor, clampZoomFactor, LOGICAL_WIDTH } from './zoom-calculator'

describe('calculateZoomFactor', () => {
  it('Full HD（1920px）で zoomFactor 1.0 を返す', () => {
    expect(calculateZoomFactor(1920)).toBe(1.0)
  })

  it('最小ウィンドウ幅（1280px）で約 0.667 を返す', () => {
    const factor = calculateZoomFactor(1280)
    expect(factor).toBeCloseTo(1280 / 1920, 5)
  })

  it('2K/QHD（2560px）で約 1.333 を返す', () => {
    const factor = calculateZoomFactor(2560)
    expect(factor).toBeCloseTo(2560 / 1920, 5)
  })

  it('4K/UHD（3840px）で zoomFactor 2.0 を返す', () => {
    expect(calculateZoomFactor(3840)).toBe(2.0)
  })

  it('デフォルトウィンドウ幅（1440px）で 0.75 を返す', () => {
    expect(calculateZoomFactor(1440)).toBe(0.75)
  })

  it('極端に小さい幅は最小値にクランプされる', () => {
    expect(calculateZoomFactor(100)).toBe(0.5)
  })

  it('極端に大きい幅は最大値にクランプされる', () => {
    expect(calculateZoomFactor(10000)).toBe(4.0)
  })
})

describe('clampZoomFactor', () => {
  it('範囲内の値はそのまま返す', () => {
    expect(clampZoomFactor(1.0)).toBe(1.0)
    expect(clampZoomFactor(2.0)).toBe(2.0)
  })

  it('最小値未満をクランプする', () => {
    expect(clampZoomFactor(0.1)).toBe(0.5)
  })

  it('最大値超過をクランプする', () => {
    expect(clampZoomFactor(5.0)).toBe(4.0)
  })

  it('カスタム範囲を指定できる', () => {
    expect(clampZoomFactor(0.3, 0.5, 2.0)).toBe(0.5)
    expect(clampZoomFactor(3.0, 0.5, 2.0)).toBe(2.0)
    expect(clampZoomFactor(1.5, 0.5, 2.0)).toBe(1.5)
  })
})

describe('LOGICAL_WIDTH', () => {
  it('論理基準幅が 1920 である', () => {
    expect(LOGICAL_WIDTH).toBe(1920)
  })
})
