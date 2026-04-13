import { VoiceWaveform } from '@renderer/components/layout/VoiceWaveform'
import { SilhouetteOverlay } from '@renderer/components/layout/SilhouetteOverlay'
import { FingerShadow } from '@renderer/components/layout/FingerShadow'
import { ColorToneOverlay } from '@renderer/components/layout/ColorToneOverlay'

/**
 * 覗き込み演出コンテナ（component_tree.md / state_management.md §4.3）
 *
 * VoiceWaveform, SilhouetteOverlay, FingerShadow, ColorToneOverlay を束ねる。
 * 各子コンポーネントが uiStore を個別購読して表示/非表示を制御する。
 */
export function PeekingEffects(): JSX.Element {
  return (
    <>
      <ColorToneOverlay />
      <VoiceWaveform />
      <SilhouetteOverlay />
      <FingerShadow />
    </>
  )
}
