import { useEffect, useRef } from 'react'
import { useUiStore } from '@renderer/stores/uiStore'
import type { OffuStage } from '@common/types/ui'
import './OfuAnimation.css'

/**
 * おっふ演出の合計持続時間（ms）
 * O1: skew + shake (160ms)
 * O2: O1 + avatar pulse (160 + 240 = 400ms)
 * O3: O1 + O2 + portrait flash + whiteout (400 + 800 = 1200ms)
 */
const STAGE_DURATIONS: Record<Exclude<OffuStage, null>, number> = {
  O1: 160,
  O2: 400,
  O3: 1200,
}

/**
 * おっふ演出コンポーネント（phase_transitions.md §2.3 / §6.2）
 *
 * 3段階演出（O1基本 / O2追加 / O3クライマックス）をフルスクリーン
 * オーバーレイとして描画する。uiStore.offuStage を購読し、
 * 演出完了後に clearOfuStage() で自動リセットする。
 */
export function OfuAnimation(): JSX.Element | null {
  const offuStage = useUiStore((s) => s.offuStage)
  const clearOfuStage = useUiStore((s) => s.clearOfuStage)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (offuStage === null) return

    // SE再生スタブ（音声アセット統合は別Issueで対応）
    console.debug(`[OfuAnimation] SE stub: おっふ ${offuStage}`)

    // app-shell に歪み + 震えアニメーションを適用
    const appShell = document.querySelector('.app-shell') as HTMLElement | null
    if (appShell) {
      appShell.setAttribute('data-ofu-active', '')
    }

    const duration = STAGE_DURATIONS[offuStage]
    timerRef.current = setTimeout(() => {
      if (appShell) {
        appShell.removeAttribute('data-ofu-active')
      }
      clearOfuStage()
    }, duration)

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
      if (appShell) appShell.removeAttribute('data-ofu-active')
    }
  }, [offuStage, clearOfuStage])

  if (offuStage === null) return null

  const showPulse = offuStage === 'O2' || offuStage === 'O3'
  const showPortrait = offuStage === 'O3'

  return (
    <div
      data-testid="ofu-animation"
      data-stage={offuStage}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        pointerEvents: 'none',
        willChange: 'transform, opacity',
      }}
    >
      {showPulse && <div data-testid="ofu-avatar-pulse" className="ofu-avatar-pulse" />}
      {showPortrait && (
        <>
          <div data-testid="ofu-whiteout" className="ofu-whiteout" />
          <div data-testid="ofu-portrait-flash" className="ofu-portrait-flash" />
        </>
      )}
    </div>
  )
}
