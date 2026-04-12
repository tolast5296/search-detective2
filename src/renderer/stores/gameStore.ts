import { create } from 'zustand'
import { devtools, subscribeWithSelector } from 'zustand/middleware'
import type {
  GameState,
  PhaseState,
  EpisodeProgressState,
  InvestigationBoardState,
  HypothesisState,
  CrossReferenceState,
  HintMode,
} from '@common/game-types'

/** gameStore アクション型 */
export interface GameActions {
  setPhase: (phase: PhaseState) => void
  resetEpisode: (episodeNumber: 1 | 2 | 3 | 4 | 5) => void
}

const initialPhase: PhaseState = {
  phase: 1,
  subPhase: null,
  isPlayerControlActive: true,
  currentEpisode: 1,
  playerChoice: null,
}

const initialProgress: EpisodeProgressState = {
  discoveredRecordIds: [],
  viewedRecordIds: [],
  viewedForeshadowingIds: [],
  autonomousStepsCompleted: 0,
  playTimeSeconds: 0,
}

const initialInvestigationBoard: InvestigationBoardState = {
  factCards: [],
  connections: [],
  isReadOnly: false,
  canvasScrollPosition: { x: 0, y: 0 },
}

const initialHypotheses: HypothesisState = {
  hypotheses: [],
  eliminatedStack: [],
}

const initialCrossReference: CrossReferenceState = {
  activeSession: null,
  completedResults: [],
}

export const initialGameState: GameState = {
  phase: initialPhase,
  progress: initialProgress,
  investigationBoard: initialInvestigationBoard,
  hypotheses: initialHypotheses,
  crossReference: initialCrossReference,
  activeRebuttal: null,
  evaluation: null,
  hintMode: 'partner' as HintMode,
}

export const useGameStore = create<GameState & GameActions>()(
  devtools(
    subscribeWithSelector((set) => ({
      ...initialGameState,

      setPhase: (phase: PhaseState) => set({ phase }, false, 'setPhase'),

      resetEpisode: (episodeNumber: 1 | 2 | 3 | 4 | 5) =>
        set(
          {
            phase: { ...initialPhase, currentEpisode: episodeNumber },
            progress: initialProgress,
            investigationBoard: initialInvestigationBoard,
            hypotheses: initialHypotheses,
            crossReference: initialCrossReference,
            activeRebuttal: null,
            evaluation: null,
          },
          false,
          'resetEpisode',
        ),
    })),
    { name: 'gameStore' },
  ),
)
