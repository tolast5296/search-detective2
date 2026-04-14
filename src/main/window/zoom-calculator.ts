/** 論理基準幅（design_system.md §10.1） */
export const LOGICAL_WIDTH = 1920

/** zoomFactor の最小値（1280 / 1920 ≒ 0.667） */
const MIN_ZOOM = 0.5

/** zoomFactor の最大値 */
const MAX_ZOOM = 4.0

/**
 * コンテンツ幅から zoomFactor を計算する（design_system.md §10.4.1）
 *
 * zoomFactor = contentWidth / 1920
 * CSS 論理空間を常に 1920×1080 に保つための均一スケーリング係数。
 */
export function calculateZoomFactor(contentWidth: number): number {
  const factor = contentWidth / LOGICAL_WIDTH
  return clampZoomFactor(factor)
}

/**
 * zoomFactor を有効範囲にクランプする
 */
export function clampZoomFactor(
  factor: number,
  min: number = MIN_ZOOM,
  max: number = MAX_ZOOM,
): number {
  return Math.min(max, Math.max(min, factor))
}
