import { create } from 'zustand'
import { devtools, subscribeWithSelector } from 'zustand/middleware'
import type {
  GameState,
  PhaseState,
  EpisodeProgressState,
  InvestigationBoardState,
  HypothesisState,
  HypothesisCard,
  CrossReferenceState,
  CrossReferenceRow,
  NovelState,
  HintMode,
  FactCard,
  EliminationPairing,
  ComparisonDefinition,
  ComparisonAnswer,
  JudgmentMark,
  RebuttalConfig,
  RebuttalEvent,
  RebuttalState,
  EvaluationMetrics,
  FreeInvestigationState,
  EventLogEntry,
  SubStoryDef,
} from '@common/game-types'
import type { EpisodeScript } from '@common/ipc-types'
import { setLoadedScenes, findScene, resetLoadedScenes } from '@renderer/stores/novelSceneCache'
import { validateFactCardAddition, snapToGrid } from '@renderer/logic/investigationBoard'
import { buildComparisonRows, generateResultCard } from '@renderer/logic/crossReference'
import { validateElimination, checkLockRelease } from '@renderer/logic/hypothesisElimination'
import {
  validateContradictionSelection,
  validateEvidenceSet,
  determineRebuttalTransition,
} from '@renderer/logic/rebuttal'
import { calculateElapsedTime, addPlaytime } from '@renderer/logic/playtimeTracker'
import { calculateSubStoryProgress } from '@renderer/logic/freeInvestigation'

/** gameStore アクション型 */
export interface GameActions {
  setPhase: (phase: PhaseState) => void
  resetEpisode: (episodeNumber: 1 | 2 | 3 | 4 | 5) => void
  loadScript: (script: EpisodeScript) => void
  advanceLine: () => void
  selectChoice: (choiceId: string) => void
  setAutoMode: (enabled: boolean) => void
  addFactCard: (card: FactCard) => { added: boolean; reason?: string }
  removeFactCard: (cardId: string) => void
  updateCardPosition: (cardId: string, position: { x: number; y: number }) => void
  addConnection: (fromCardId: string, toCardId: string, label?: string) => void
  removeConnection: (connectionId: string) => void
  toggleBoardCollapse: () => void
  initializeHypotheses: (hypotheses: HypothesisCard[]) => void
  eliminateHypothesis: (
    hypothesisId: string,
    factCardId: string,
    correctPairings: EliminationPairing[],
  ) => { eliminated: boolean; reason?: string }
  unlockHypothesis: (hypothesisId: string) => void
  checkAndUnlockHypotheses: (discoveredEvidence: string[]) => string[]
  setHypothesesDisabled: (disabled: boolean) => void
  startCrossReference: (
    sourceA: FactCard,
    sourceB: FactCard,
    comparisonDef: ComparisonDefinition,
  ) => void
  setRowJudgment: (rowId: string, judgment: ComparisonAnswer) => void
  completeCrossReference: (resultCardId: string) => void
  closeCrossReference: () => void
  startRebuttal: (config: RebuttalConfig) => void
  advanceRebuttalState: (event: RebuttalEvent) => void
  selectContradiction: (claimId: string) => { correct: boolean }
  addEvidenceToTray: (factCardId: string) => { added: boolean; reason?: string }
  removeEvidenceFromTray: (factCardId: string) => void
  clearEvidenceTray: () => void
  submitEvidence: () => { correct: boolean; reason?: string }
  endRebuttal: () => void
  startSession: () => void
  pauseSession: () => void
  setEvaluation: (metrics: EvaluationMetrics) => void
  discoverNoiseRecord: (
    recordId: string,
    label: string,
    subStoryDefinitions: SubStoryDef[],
    now: number,
  ) => void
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
  isCollapsed: false,
  canvasScrollPosition: { x: 0, y: 0 },
}

const initialHypotheses: HypothesisState = {
  hypotheses: [],
  eliminatedStack: [],
  isDisabled: false,
}

const initialCrossReference: CrossReferenceState = {
  activeSession: null,
  completedResults: [],
}

const initialFreeInvestigation: FreeInvestigationState = {
  discoveredNoiseRecordIds: [],
  subStoryProgress: {},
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
  freeInvestigation: initialFreeInvestigation,
  eventLog: [] as EventLogEntry[],
  sessionStartTime: null,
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
            freeInvestigation: initialFreeInvestigation,
            eventLog: [],
            sessionStartTime: null,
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

      addFactCard: (card: FactCard) => {
        const { investigationBoard } = get()
        const result = validateFactCardAddition(card, investigationBoard.factCards)
        if (!result.valid) return { added: false, reason: result.reason }
        const snapped = snapToGrid(card.position.x, card.position.y)
        set(
          {
            investigationBoard: {
              ...investigationBoard,
              factCards: [...investigationBoard.factCards, { ...card, position: snapped }],
            },
          },
          false,
          'addFactCard',
        )
        return { added: true }
      },

      removeFactCard: (cardId: string) => {
        const { investigationBoard } = get()
        set(
          {
            investigationBoard: {
              ...investigationBoard,
              factCards: investigationBoard.factCards.filter((c) => c.id !== cardId),
              connections: investigationBoard.connections.filter(
                (conn) => conn.fromCardId !== cardId && conn.toCardId !== cardId,
              ),
            },
          },
          false,
          'removeFactCard',
        )
      },

      updateCardPosition: (cardId: string, position: { x: number; y: number }) => {
        const { investigationBoard } = get()
        const snapped = snapToGrid(position.x, position.y)
        set(
          {
            investigationBoard: {
              ...investigationBoard,
              factCards: investigationBoard.factCards.map((c) =>
                c.id === cardId ? { ...c, position: snapped } : c,
              ),
            },
          },
          false,
          'updateCardPosition',
        )
      },

      addConnection: (fromCardId: string, toCardId: string, label?: string) => {
        const { investigationBoard } = get()
        const id = `conn-${fromCardId}-${toCardId}`
        const exists = investigationBoard.connections.some(
          (conn) =>
            (conn.fromCardId === fromCardId && conn.toCardId === toCardId) ||
            (conn.fromCardId === toCardId && conn.toCardId === fromCardId),
        )
        if (exists) return
        set(
          {
            investigationBoard: {
              ...investigationBoard,
              connections: [
                ...investigationBoard.connections,
                { id, fromCardId, toCardId, label: label ?? '' },
              ],
            },
          },
          false,
          'addConnection',
        )
      },

      removeConnection: (connectionId: string) => {
        const { investigationBoard } = get()
        set(
          {
            investigationBoard: {
              ...investigationBoard,
              connections: investigationBoard.connections.filter((c) => c.id !== connectionId),
            },
          },
          false,
          'removeConnection',
        )
      },

      toggleBoardCollapse: () => {
        const { investigationBoard } = get()
        set(
          {
            investigationBoard: {
              ...investigationBoard,
              isCollapsed: !investigationBoard.isCollapsed,
            },
          },
          false,
          'toggleBoardCollapse',
        )
      },

      initializeHypotheses: (hypotheses: HypothesisCard[]) => {
        set(
          {
            hypotheses: {
              hypotheses,
              eliminatedStack: [],
              isDisabled: false,
            },
          },
          false,
          'initializeHypotheses',
        )
      },

      eliminateHypothesis: (
        hypothesisId: string,
        factCardId: string,
        correctPairings: EliminationPairing[],
      ) => {
        const { hypotheses, investigationBoard } = get()
        const hypothesis = hypotheses.hypotheses.find((h) => h.id === hypothesisId)
        if (!hypothesis) return { eliminated: false, reason: 'not_found' }

        const factCard = investigationBoard.factCards.find((c) => c.id === factCardId)
        if (!factCard) return { eliminated: false, reason: 'card_not_found' }

        const result = validateElimination(factCard, hypothesis, correctPairings)
        if (!result.valid) return { eliminated: false, reason: result.reason }

        set(
          {
            hypotheses: {
              hypotheses: hypotheses.hypotheses.map((h) =>
                h.id === hypothesisId
                  ? { ...h, status: 'eliminated' as const, eliminatedByCardId: factCardId }
                  : h,
              ),
              eliminatedStack: [...hypotheses.eliminatedStack, hypothesisId],
            },
          },
          false,
          'eliminateHypothesis',
        )
        return { eliminated: true }
      },

      unlockHypothesis: (hypothesisId: string) => {
        const { hypotheses } = get()
        set(
          {
            hypotheses: {
              ...hypotheses,
              hypotheses: hypotheses.hypotheses.map((h) =>
                h.id === hypothesisId && h.status === 'locked'
                  ? { ...h, status: 'candidate' as const }
                  : h,
              ),
            },
          },
          false,
          'unlockHypothesis',
        )
      },

      checkAndUnlockHypotheses: (discoveredEvidence: string[]) => {
        const { hypotheses } = get()
        const unlocked: string[] = []

        const updated = hypotheses.hypotheses.map((h) => {
          if (checkLockRelease(h, discoveredEvidence)) {
            unlocked.push(h.id)
            return { ...h, status: 'candidate' as const }
          }
          return h
        })

        if (unlocked.length > 0) {
          set(
            { hypotheses: { ...hypotheses, hypotheses: updated } },
            false,
            'checkAndUnlockHypotheses',
          )
        }
        return unlocked
      },

      setHypothesesDisabled: (disabled: boolean) => {
        const { hypotheses } = get()
        set({ hypotheses: { ...hypotheses, isDisabled: disabled } }, false, 'setHypothesesDisabled')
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

      startRebuttal: (config: RebuttalConfig) => {
        const rebuttal: RebuttalState = {
          phase: 'npc-assertion',
          npcClaimText: config.npcClaimText,
          claims: config.claims,
          selectedClaimId: null,
          evidenceTray: [],
          evidenceRequirement: config.evidenceRequirement,
          wrongAttempts: 0,
          hintTexts: config.hintTexts,
          cooperativeText: config.cooperativeText,
        }
        set({ activeRebuttal: rebuttal }, false, 'startRebuttal')
      },

      advanceRebuttalState: (event: RebuttalEvent) => {
        const { activeRebuttal } = get()
        if (!activeRebuttal) return
        const nextPhase = determineRebuttalTransition(activeRebuttal.phase, event)
        if (nextPhase === activeRebuttal.phase) return
        set(
          { activeRebuttal: { ...activeRebuttal, phase: nextPhase } },
          false,
          'advanceRebuttalState',
        )
      },

      selectContradiction: (claimId: string) => {
        const { activeRebuttal } = get()
        if (!activeRebuttal) return { correct: false }
        const correctClaim = activeRebuttal.claims.find((c) => c.isCorrect)
        if (!correctClaim) return { correct: false }
        const correct = validateContradictionSelection(claimId, correctClaim.id)
        if (correct) {
          set(
            { activeRebuttal: { ...activeRebuttal, selectedClaimId: claimId } },
            false,
            'selectContradiction',
          )
        }
        return { correct }
      },

      addEvidenceToTray: (factCardId: string) => {
        const { activeRebuttal } = get()
        if (!activeRebuttal) return { added: false, reason: 'no_rebuttal' }
        if (activeRebuttal.evidenceTray.includes(factCardId)) {
          return { added: false, reason: 'duplicate' }
        }
        const maxCards = activeRebuttal.evidenceRequirement.mode === 'single' ? 1 : 4
        if (activeRebuttal.evidenceTray.length >= maxCards) {
          return { added: false, reason: 'tray_full' }
        }
        set(
          {
            activeRebuttal: {
              ...activeRebuttal,
              evidenceTray: [...activeRebuttal.evidenceTray, factCardId],
            },
          },
          false,
          'addEvidenceToTray',
        )
        return { added: true }
      },

      removeEvidenceFromTray: (factCardId: string) => {
        const { activeRebuttal } = get()
        if (!activeRebuttal) return
        set(
          {
            activeRebuttal: {
              ...activeRebuttal,
              evidenceTray: activeRebuttal.evidenceTray.filter((id) => id !== factCardId),
            },
          },
          false,
          'removeEvidenceFromTray',
        )
      },

      clearEvidenceTray: () => {
        const { activeRebuttal } = get()
        if (!activeRebuttal) return
        set({ activeRebuttal: { ...activeRebuttal, evidenceTray: [] } }, false, 'clearEvidenceTray')
      },

      submitEvidence: () => {
        const { activeRebuttal } = get()
        if (!activeRebuttal) return { correct: false, reason: 'no_rebuttal' }
        const result = validateEvidenceSet(
          activeRebuttal.evidenceTray,
          activeRebuttal.evidenceRequirement,
        )
        if (result.valid) {
          const nextPhase = determineRebuttalTransition('judging', 'correct')
          set({ activeRebuttal: { ...activeRebuttal, phase: nextPhase } }, false, 'submitEvidence')
          return { correct: true }
        }
        const nextPhase = determineRebuttalTransition('judging', 'wrong')
        set(
          {
            activeRebuttal: {
              ...activeRebuttal,
              phase: nextPhase,
              wrongAttempts: activeRebuttal.wrongAttempts + 1,
              evidenceTray: [],
            },
          },
          false,
          'submitEvidence',
        )
        return { correct: false, reason: result.reason }
      },

      endRebuttal: () => {
        set({ activeRebuttal: null }, false, 'endRebuttal')
      },

      discoverNoiseRecord: (
        recordId: string,
        label: string,
        subStoryDefinitions: SubStoryDef[],
        now: number,
      ) => {
        const { freeInvestigation, eventLog } = get()
        if (freeInvestigation.discoveredNoiseRecordIds.includes(recordId)) return

        const updatedIds = [...freeInvestigation.discoveredNoiseRecordIds, recordId]
        const updatedProgress = { ...freeInvestigation.subStoryProgress }
        const newEntries: EventLogEntry[] = [
          {
            id: `event-noise-${recordId}`,
            type: 'noise-record',
            label,
            discoveredAt: now,
          },
        ]

        for (const ss of subStoryDefinitions) {
          const progress = calculateSubStoryProgress(ss, updatedIds)
          const wasPreviouslyComplete = freeInvestigation.subStoryProgress[ss.id]?.isComplete
          updatedProgress[ss.id] = progress

          if (progress.isComplete && !wasPreviouslyComplete) {
            newEntries.push({
              id: `event-ss-${ss.id}`,
              type: 'sub-story-complete',
              label: ss.title,
              discoveredAt: now,
            })
          }
        }

        set(
          {
            freeInvestigation: {
              discoveredNoiseRecordIds: updatedIds,
              subStoryProgress: updatedProgress,
            },
            eventLog: [...eventLog, ...newEntries],
          },
          false,
          'discoverNoiseRecord',
        )
      },

      startSession: () => {
        set({ sessionStartTime: Date.now() }, false, 'startSession')
      },

      pauseSession: () => {
        const { sessionStartTime, progress } = get()
        if (sessionStartTime === null) return
        const elapsed = calculateElapsedTime(sessionStartTime, Date.now())
        set(
          {
            progress: {
              ...progress,
              playTimeSeconds: addPlaytime(progress.playTimeSeconds, elapsed),
            },
            sessionStartTime: null,
          },
          false,
          'pauseSession',
        )
      },

      setEvaluation: (metrics: EvaluationMetrics) => {
        set({ evaluation: metrics }, false, 'setEvaluation')
      },
    })),
    { name: 'gameStore' },
  ),
)

/** テスト用: loadedScenes をリセットする */
export { resetLoadedScenes as _resetLoadedScenes } from '@renderer/stores/novelSceneCache'
