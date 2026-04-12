import { describe, it, expect } from 'vitest'
import type {
  ErrorState,
  EmptyState,
  PeekingEffect,
  IdleTimer,
  HintDisplay,
  OffuStage,
  UIState,
} from './ui'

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
      | undefined = undefined
    expect(_check).toBeUndefined()
  })
})
