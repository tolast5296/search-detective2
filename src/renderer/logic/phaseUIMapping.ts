import type { PhaseState } from '@common/game-types'
import type { PeekingEffect, OffuStage, UIState } from '@common/types/ui'

/**
 * フェーズ連動UIマッピング（state_management.md §4.3.1）
 *
 * gameStore の phase 変化に応じて uiStore に反映すべき
 * UI状態の部分更新を返す純関数。
 */

type PhaseUIState = Pick<UIState, 'peekingEffect' | 'colorTone' | 'frameShadow' | 'offuStage'>

export function deriveUIStateFromPhase(phase: PhaseState): PhaseUIState {
  const peekingEffect: PeekingEffect = {
    voiceWaveform: false,
    silhouette: false,
    fingerShadow: false,
  }
  let colorTone: UIState['colorTone'] = 'default'
  let frameShadow: UIState['frameShadow'] = 'normal'
  let offuStage: OffuStage = null

  switch (phase.phase) {
    case 1:
      peekingEffect.voiceWaveform = true
      offuStage = 'O1'
      break

    case 2:
      peekingEffect.voiceWaveform = true
      peekingEffect.silhouette = true
      offuStage = 'O2'
      break

    case 2.5:
      peekingEffect.voiceWaveform = true
      peekingEffect.silhouette = true
      peekingEffect.fingerShadow = true
      colorTone = 'lavender'
      offuStage = 'O2'
      break

    case 3:
      switch (phase.subPhase) {
        case 'autonomous':
          colorTone = 'whiteout'
          frameShadow = 'strong'
          break

        case 'finalSearch':
          offuStage = 'O2'
          break

        case 'ending':
          if (phase.playerChoice === 'dress') {
            colorTone = 'eveningDusk'
          } else {
            colorTone = 'morningCream'
            offuStage = 'O3'
          }
          break
      }
      break
  }

  return { peekingEffect, colorTone, frameShadow, offuStage }
}
