import { useCallback } from 'react'
import { useGameStore } from '@renderer/stores/gameStore'
import { useUiStore } from '@renderer/stores/uiStore'
import { calculateHintLevel } from '@renderer/logic/rebuttal'
import type { RebuttalEvent, RebuttalState, HintMode } from '@common/game-types'

export interface RebuttalStateMachine {
  rebuttal: RebuttalState | null
  phase: RebuttalState['phase'] | 'idle'
  handleTextComplete: () => void
  handleClaimSelected: (claimId: string) => { correct: boolean }
  handleEvidencePresented: () => void
  handleSubmitEvidence: () => { correct: boolean; reason?: string }
  handleHintConfirmed: () => void
  handleAnimationComplete: () => void
  handleCooperativeTextComplete: () => void
  addEvidence: (factCardId: string) => { added: boolean; reason?: string }
  removeEvidence: (factCardId: string) => void
  clearEvidence: () => void
}

/**
 * 反論フェーズのステートマシンを管理するカスタムhook
 * gameStoreのアクションをラップし、UI側の副作用（ヒント表示等）を統合する
 */
export function useRebuttalStateMachine(): RebuttalStateMachine {
  const rebuttal = useGameStore((s) => s.activeRebuttal)
  const hintMode = useGameStore((s) => s.hintMode)
  const advanceState = useGameStore((s) => s.advanceRebuttalState)
  const selectContradiction = useGameStore((s) => s.selectContradiction)
  const addEvidenceToTray = useGameStore((s) => s.addEvidenceToTray)
  const removeEvidenceFromTray = useGameStore((s) => s.removeEvidenceFromTray)
  const clearEvidenceTray = useGameStore((s) => s.clearEvidenceTray)
  const submitEvidence = useGameStore((s) => s.submitEvidence)
  const showHint = useUiStore((s) => s.showHint)

  const phase = rebuttal?.phase ?? 'idle'

  const advance = useCallback(
    (event: RebuttalEvent) => {
      advanceState(event)
    },
    [advanceState],
  )

  const handleTextComplete = useCallback(() => {
    advance('text-complete')
  }, [advance])

  const handleClaimSelected = useCallback(
    (claimId: string) => {
      const result = selectContradiction(claimId)
      if (result.correct) {
        advance('claim-selected')
      } else if (rebuttal) {
        showWrongClaimHint(rebuttal, hintMode, showHint)
      }
      return result
    },
    [selectContradiction, advance, rebuttal, hintMode, showHint],
  )

  const handleEvidencePresented = useCallback(() => {
    advance('evidence-presented')
  }, [advance])

  const handleSubmitEvidence = useCallback(() => {
    const result = submitEvidence()
    if (!result.correct && rebuttal) {
      showWrongEvidenceHint(rebuttal, hintMode, showHint)
    }
    return result
  }, [submitEvidence, rebuttal, hintMode, showHint])

  const handleHintConfirmed = useCallback(() => {
    advance('hint-confirmed')
  }, [advance])

  const handleAnimationComplete = useCallback(() => {
    advance('animation-complete')
  }, [advance])

  const handleCooperativeTextComplete = useCallback(() => {
    advance('text-complete')
  }, [advance])

  const addEvidence = useCallback(
    (factCardId: string) => addEvidenceToTray(factCardId),
    [addEvidenceToTray],
  )

  const removeEvidence = useCallback(
    (factCardId: string) => removeEvidenceFromTray(factCardId),
    [removeEvidenceFromTray],
  )

  const clearEvidence = useCallback(() => clearEvidenceTray(), [clearEvidenceTray])

  return {
    rebuttal,
    phase,
    handleTextComplete,
    handleClaimSelected,
    handleEvidencePresented,
    handleSubmitEvidence,
    handleHintConfirmed,
    handleAnimationComplete,
    handleCooperativeTextComplete,
    addEvidence,
    removeEvidence,
    clearEvidence,
  }
}

function showWrongClaimHint(
  rebuttal: RebuttalState,
  hintMode: HintMode,
  showHint: (text: string, type: 'wrongAnswer') => void,
): void {
  const level = calculateHintLevel(rebuttal.wrongAttempts, hintMode)
  const hintText = rebuttal.hintTexts[Math.min(level, rebuttal.hintTexts.length - 1)]
  if (hintText) {
    showHint(hintText, 'wrongAnswer')
  }
}

function showWrongEvidenceHint(
  rebuttal: RebuttalState,
  hintMode: HintMode,
  showHint: (text: string, type: 'wrongAnswer') => void,
): void {
  const level = calculateHintLevel(rebuttal.wrongAttempts, hintMode)
  const hintText = rebuttal.hintTexts[Math.min(level, rebuttal.hintTexts.length - 1)]
  if (hintText) {
    showHint(hintText, 'wrongAnswer')
  }
}
