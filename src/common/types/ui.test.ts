import { describe, it, expect } from 'vitest'
import type {
  ErrorState,
  EmptyState,
  PeekingEffect,
  IdleTimer,
  HintDisplay,
  OffuStage,
  UIState,
  TextSpeed,
  SettingsState,
} from './ui'
import { TEXT_SPEED_CPS } from './ui'

describe('ui 型 export の検証', () => {
  it('全型が import 可能', () => {
    const _check:
      | ErrorState
      | EmptyState
      | PeekingEffect
      | IdleTimer
      | HintDisplay
      | OffuStage
      | UIState
      | TextSpeed
      | SettingsState
      | undefined = undefined
    expect(_check).toBeUndefined()
  })

  it('TEXT_SPEED_CPS が正しい値を持つ', () => {
    expect(TEXT_SPEED_CPS.slow).toBe(20)
    expect(TEXT_SPEED_CPS.normal).toBe(40)
    expect(TEXT_SPEED_CPS.fast).toBe(80)
  })
})
