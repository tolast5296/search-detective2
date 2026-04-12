import { describe, it, expect } from 'vitest'
import type {
  DialogueLine,
  Choice,
  CharacterAppearance,
  SceneData,
  PhaseTransitionTriggers,
} from './novel'

describe('novel 型 export の検証', () => {
  it('全型が import 可能', () => {
    const _check:
      | DialogueLine
      | Choice
      | CharacterAppearance
      | SceneData
      | PhaseTransitionTriggers
      | undefined = undefined
    expect(_check).toBeUndefined()
  })
})
