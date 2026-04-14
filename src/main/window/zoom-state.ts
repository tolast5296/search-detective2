import { calculateZoomFactor, clampZoomFactor } from './zoom-calculator'

/** ズームイン/アウトのステップ幅 */
export const ZOOM_STEP = 0.1

/** ユーザー操作によるズームオフセット（セッション内のみ有効） */
let userZoomOffset = 0

/** 現在のユーザーズームオフセットを取得する */
export function getUserZoomOffset(): number {
  return userZoomOffset
}

/**
 * コンテンツ幅から最終 zoomFactor を計算する。
 * autoZoom（コンテンツ幅ベース）にユーザーオフセットを加算し、有効範囲にクランプする。
 */
export function computeFinalZoom(contentWidth: number): number {
  const autoZoom = calculateZoomFactor(contentWidth)
  return clampZoomFactor(autoZoom + userZoomOffset)
}

/** ズームインする（オフセットを +ZOOM_STEP） */
export function zoomIn(): void {
  userZoomOffset = Math.round((userZoomOffset + ZOOM_STEP) * 10) / 10
}

/** ズームアウトする（オフセットを -ZOOM_STEP） */
export function zoomOut(): void {
  userZoomOffset = Math.round((userZoomOffset - ZOOM_STEP) * 10) / 10
}

/** ユーザーズームオフセットを 0 にリセットする */
export function resetUserZoom(): void {
  userZoomOffset = 0
}
