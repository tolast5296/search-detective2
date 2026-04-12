import { create } from 'zustand'
import { devtools, subscribeWithSelector } from 'zustand/middleware'
import type {
  GameState,
  PhaseState,
  EpisodeProgressState,
  InvestigationBoardState,
  HypothesisState,
  CrossReferenceState,
  NovelState,
  HintMode,
} from '@common/game-types'
import type { EpisodeScript } from '@common/ipc-types'
import { setLoadedScenes, findScene, resetLoadedScenes } from '@renderer/stores/novelSceneCache'

/** gameStore アクション型 */
export interface GameActions {
  setPhase: (phase: PhaseState) => void
  resetEpisode: (episodeNumber: 1 | 2 | 3 | 4 | 5) => void
  loadScript: (script: EpisodeScript) => void
  advanceLine: () => void
  selectChoice: (choiceId: string) => void
  setAutoMode: (enabled: boolean) => void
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

const initialNovel: NovelState = {
  currentSceneId: null,
  currentLineIndex: 0,
  isAutoMode: false,
  dialogueHistory: [],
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
  novel: initialNovel,
  investigationBoard: initialInvestigationBoard,
  hypotheses: initialHypotheses,
  crossReference: initialCrossReference,
  activeRebuttal: null,
  evaluation: null,
  hintMode: 'partner' as HintMode,
}

export const useGameStore = create<GameState & GameActions>()(
  devtools(
    subscribeWithSelector((set, get) => ({
      ...initialGameState,

      setPhase: (phase: PhaseState) => set({ phase }, false, 'setPhase'),

      resetEpisode: (episodeNumber: 1 | 2 | 3 | 4 | 5) => {
        resetLoadedScenes()
        set(
          {
            phase: { ...initialPhase, currentEpisode: episodeNumber },
            progress: initialProgress,
            novel: initialNovel,
            investigationBoard: initialInvestigationBoard,
            hypotheses: initialHypotheses,
            crossReference: initialCrossReference,
            activeRebuttal: null,
            evaluation: null,
          },
          false,
          'resetEpisode',
        )
      },

      loadScript: (script: EpisodeScript) => {
        setLoadedScenes(script.scenes)
        set(
          {
            novel: {
              ...initialNovel,
              currentSceneId: script.startingSceneId,
            },
          },
          false,
          'loadScript',
        )
      },

      advanceLine: () => {
        const { novel } = get()
        if (!novel.currentSceneId) return

        const scene = findScene(novel.currentSceneId)
        if (!scene) return

        const currentLine = scene.lines[novel.currentLineIndex]
        const history = currentLine
          ? [...novel.dialogueHistory, currentLine]
          : novel.dialogueHistory
        const nextIndex = novel.currentLineIndex + 1
        const isLastLine = nextIndex >= scene.lines.length

        set(
          {
            novel: {
              ...novel,
              currentSceneId: isLastLine
                ? (scene.nextSceneId ?? novel.currentSceneId)
                : novel.currentSceneId,
              currentLineIndex: isLastLine
                ? scene.nextSceneId
                  ? 0
                  : novel.currentLineIndex
                : nextIndex,
              dialogueHistory: history,
            },
          },
          false,
          'advanceLine',
        )
      },

      selectChoice: (choiceId: string) => {
        const { novel } = get()
        if (!novel.currentSceneId) return

        const scene = findScene(novel.currentSceneId)
        if (!scene?.choices) return

        const choice = scene.choices.find((c) => c.id === choiceId)
        if (!choice) return

        set(
          {
            novel: {
              ...novel,
              currentSceneId: choice.nextSceneId,
              currentLineIndex: 0,
            },
          },
          false,
          'selectChoice',
        )
      },

      setAutoMode: (enabled: boolean) => {
        set(
          (state) => ({
            novel: { ...state.novel, isAutoMode: enabled },
          }),
          false,
          'setAutoMode',
        )
      },
    })),
    { name: 'gameStore' },
  ),
)

/** テスト用: loadedScenes をリセットする */
export { resetLoadedScenes as _resetLoadedScenes } from '@renderer/stores/novelSceneCache'
