import { create } from 'zustand'
import { devtools, subscribeWithSelector } from 'zustand/middleware'
import type {
  GameState,
  PhaseState,
  EpisodeProgressState,
  InvestigationBoardState,
  HypothesisState,
  CrossReferenceState,
  CrossReferenceRow,
  NovelState,
  HintMode,
  FactCard,
  ComparisonDefinition,
  ComparisonAnswer,
  JudgmentMark,
} from '@common/game-types'
import type { EpisodeScript } from '@common/ipc-types'
import { setLoadedScenes, findScene, resetLoadedScenes } from '@renderer/stores/novelSceneCache'
import { buildComparisonRows, generateResultCard } from '@renderer/logic/crossReference'

/** gameStore アクション型 */
export interface GameActions {
  setPhase: (phase: PhaseState) => void
  resetEpisode: (episodeNumber: 1 | 2 | 3 | 4 | 5) => void
  loadScript: (script: EpisodeScript) => void
  advanceLine: () => void
  selectChoice: (choiceId: string) => void
  setAutoMode: (enabled: boolean) => void
  startCrossReference: (
    sourceA: FactCard,
    sourceB: FactCard,
    comparisonDef: ComparisonDefinition,
  ) => void
  setRowJudgment: (rowId: string, judgment: ComparisonAnswer) => void
  completeCrossReference: (resultCardId: string) => void
  closeCrossReference: () => void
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

      startCrossReference: (
        sourceA: FactCard,
        sourceB: FactCard,
        comparisonDef: ComparisonDefinition,
      ) => {
        const compRows = buildComparisonRows(sourceA, sourceB, comparisonDef)
        const rows: CrossReferenceRow[] = compRows.map((r) => ({
          fieldName: r.fieldLabel,
          leftValue: r.valueA,
          rightValue: r.valueB,
          judgment: null,
        }))
        set(
          {
            crossReference: {
              ...get().crossReference,
              activeSession: {
                mode: 'text' as const,
                leftRecordId: sourceA.sourceRecordId,
                rightRecordId: sourceB.sourceRecordId,
                rows,
              },
            },
          },
          false,
          'startCrossReference',
        )
      },

      setRowJudgment: (rowId: string, judgment: ComparisonAnswer) => {
        const { crossReference } = get()
        if (!crossReference.activeSession) return

        const markMap: Record<ComparisonAnswer, JudgmentMark> = {
          match: '○',
          mismatch: '×',
          unknown: '△',
        }
        const mark = markMap[judgment]

        const updatedRows = crossReference.activeSession.rows.map((row, index) =>
          String(index) === rowId || row.fieldName === rowId ? { ...row, judgment: mark } : row,
        )
        set(
          {
            crossReference: {
              ...crossReference,
              activeSession: {
                ...crossReference.activeSession,
                rows: updatedRows,
              },
            },
          },
          false,
          'setRowJudgment',
        )
      },

      completeCrossReference: (resultCardId: string) => {
        const { crossReference } = get()
        if (!crossReference.activeSession) return

        const judgments = crossReference.activeSession.rows
          .filter(
            (r): r is CrossReferenceRow & { judgment: NonNullable<JudgmentMark> } =>
              r.judgment !== null,
          )
          .map((r, index) => {
            const markToAnswer: Record<string, ComparisonAnswer> = {
              '○': 'match',
              '×': 'mismatch',
              '△': 'unknown',
            }
            return {
              rowId: String(index),
              judgment: markToAnswer[r.judgment] as ComparisonAnswer,
              isCorrect: true,
            }
          })

        const resultCard = generateResultCard(crossReference.activeSession, judgments, resultCardId)

        set(
          {
            crossReference: {
              activeSession: null,
              completedResults: [...crossReference.completedResults, resultCard],
            },
          },
          false,
          'completeCrossReference',
        )
      },

      closeCrossReference: () => {
        set(
          (state) => ({
            crossReference: {
              ...state.crossReference,
              activeSession: null,
            },
          }),
          false,
          'closeCrossReference',
        )
      },
    })),
    { name: 'gameStore' },
  ),
)

/** テスト用: loadedScenes をリセットする */
export { resetLoadedScenes as _resetLoadedScenes } from '@renderer/stores/novelSceneCache'
