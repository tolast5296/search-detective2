import { describe, it, expect } from 'vitest'
import type {
  PhaseState,
  EpisodeProgressState,
  FactCard,
  Connection,
  InvestigationBoardState,
  HypothesisCard,
  HypothesisState,
  EliminationPairing,
  JudgmentMark,
  CrossReferenceRow,
  CrossReferenceSession,
  CrossReferenceResultCard,
  CrossReferenceState,
  RebuttalState,
  EvaluationMetrics,
  HintMode,
  NovelState,
  GameState,
  SubStoryDef,
  FreeInvestigationState,
  EventLogEntry,
} from './game-types'

describe('game-types export の検証', () => {
  it('全型が import 可能', () => {
    const _check:
      | PhaseState
      | EpisodeProgressState
      | FactCard
      | Connection
      | InvestigationBoardState
      | HypothesisCard
      | HypothesisState
      | EliminationPairing
      | JudgmentMark
      | CrossReferenceRow
      | CrossReferenceSession
      | CrossReferenceResultCard
      | CrossReferenceState
      | RebuttalState
      | EvaluationMetrics
      | HintMode
      | NovelState
      | GameState
      | SubStoryDef
      | FreeInvestigationState
      | EventLogEntry
      | undefined = undefined
    expect(_check).toBeUndefined()
  })
})
