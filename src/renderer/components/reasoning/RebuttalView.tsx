import { useState, useCallback, useMemo } from 'react'
import { useRebuttalStateMachine } from '@renderer/hooks/useRebuttalStateMachine'
import { useGameStore } from '@renderer/stores/gameStore'
import { getAvailableClaimHighlights } from '@renderer/logic/rebuttal'
import { NpcAssertionPanel } from './NpcAssertionPanel'
import { EvidenceSetTray } from './EvidenceSetTray'
import { RebuttalDialogue } from './RebuttalDialogue'
import { TextShatterAnimation } from './TextShatterAnimation'
import type { FactCard } from '@common/game-types'

/**
 * 反論フェーズ全体コンテナ（SC-REASON-06）
 *
 * メインビューポート内に3領域構造:
 * - NPC主張パネル（上部約40%）
 * - 証拠トレイ（80px）
 * - パテ太郎台詞エリア（120px）
 */
export function RebuttalView(): JSX.Element | null {
  const sm = useRebuttalStateMachine()
  const factCards = useGameStore((s) => s.investigationBoard.factCards)
  const hintMode = useGameStore((s) => s.hintMode)
  const endRebuttal = useGameStore((s) => s.endRebuttal)

  const [wrongClaimId, setWrongClaimId] = useState<string | null>(null)
  const [showWrongFeedback, setShowWrongFeedback] = useState(false)
  const [shatterText, setShatterText] = useState<string | null>(null)

  const rebuttal = sm.rebuttal

  // ヒントレベルに応じた矛盾候補の絞り込み
  const availableClaims = useMemo(
    () =>
      rebuttal
        ? getAvailableClaimHighlights(rebuttal.claims, rebuttal.wrongAttempts, hintMode)
        : [],
    [rebuttal, hintMode],
  )

  // 正解の矛盾箇所
  const correctClaimId = useMemo(
    () => rebuttal?.claims.find((c) => c.isCorrect)?.id ?? '',
    [rebuttal],
  )
  const correctClaimText = useMemo(
    () => rebuttal?.claims.find((c) => c.isCorrect)?.text ?? '',
    [rebuttal],
  )

  // 証拠トレイのFactCardを実体化
  const trayCards: FactCard[] = useMemo(
    () =>
      rebuttal
        ? rebuttal.evidenceTray
            .map((id) => factCards.find((fc) => fc.id === id))
            .filter((fc): fc is FactCard => fc != null)
        : [],
    [rebuttal, factCards],
  )

  // 矛盾箇所選択
  const handleClaimSelect = useCallback(
    (claimId: string) => {
      if (sm.phase !== 'claim-selection') return
      const result = sm.handleClaimSelected(claimId)
      if (!result.correct) {
        setWrongClaimId(claimId)
        setShowWrongFeedback(true)
        setTimeout(() => {
          setShowWrongFeedback(false)
          setWrongClaimId(null)
        }, 400)
      }
    },
    [sm],
  )

  // 証拠提出
  const handleSubmit = useCallback(() => {
    if (sm.phase !== 'evidence-presentation') return
    sm.handleEvidencePresented()
    const result = sm.handleSubmitEvidence()
    if (result.correct) {
      setShatterText(correctClaimText)
    }
  }, [sm, correctClaimText])

  // テキスト砕けアニメーション完了
  const handleShatterComplete = useCallback(() => {
    setShatterText(null)
    sm.handleAnimationComplete()
  }, [sm])

  // 協働テキスト完了 → おっふトリガー
  const handleCooperativeComplete = useCallback(() => {
    sm.handleCooperativeTextComplete()
    endRebuttal()
  }, [sm, endRebuttal])

  // 誤答ヒント確認
  const handleHintConfirmed = useCallback(() => {
    sm.handleHintConfirmed()
  }, [sm])

  // NPC主張テキスト完了
  const handleNpcTextComplete = useCallback(() => {
    sm.handleTextComplete()
  }, [sm])

  // 現在のフェーズに応じたダイアログテキスト
  const dialogueText = useMemo(() => {
    if (!rebuttal) return ''
    if (sm.phase === 'wrong-feedback') {
      const hintIndex = Math.min(rebuttal.wrongAttempts - 1, rebuttal.hintTexts.length - 1)
      return rebuttal.hintTexts[Math.max(0, hintIndex)] ?? ''
    }
    if (sm.phase === 'cooperative-expansion') {
      return rebuttal.cooperativeText
    }
    return ''
  }, [sm.phase, rebuttal])

  const dialogueCallback = useMemo(() => {
    if (sm.phase === 'wrong-feedback') return handleHintConfirmed
    if (sm.phase === 'cooperative-expansion') return handleCooperativeComplete
    if (sm.phase === 'npc-assertion') return handleNpcTextComplete
    return () => {}
  }, [sm.phase, handleHintConfirmed, handleCooperativeComplete, handleNpcTextComplete])

  const isSubmitDisabled = sm.phase !== 'evidence-presentation' && sm.phase !== 'claim-selection'

  if (!rebuttal) return null

  return (
    <div
      className="rebuttal-view"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        backgroundColor: 'var(--color-bg-base, #F5EFE0)',
      }}
    >
      {/* NPC主張パネル（上部） */}
      <div style={{ flex: 1, minHeight: 0, overflow: 'auto', position: 'relative' }}>
        <NpcAssertionPanel
          npcName="NPC"
          claimText={rebuttal.npcClaimText}
          claims={availableClaims}
          selectedClaimId={rebuttal.selectedClaimId}
          correctClaimId={correctClaimId}
          showCorrectFeedback={
            sm.phase === 'success-animation' || sm.phase === 'cooperative-expansion'
          }
          showWrongFeedback={showWrongFeedback}
          wrongClaimId={wrongClaimId}
          onSelectClaim={handleClaimSelect}
        />

        {/* テキスト砕けアニメーション（成功時） */}
        {shatterText && (
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              fontSize: 24,
              fontFamily: 'var(--font-mincho)',
              zIndex: 10,
              pointerEvents: 'none',
            }}
          >
            <TextShatterAnimation text={shatterText} onComplete={handleShatterComplete} />
          </div>
        )}
      </div>

      {/* 証拠トレイ（中央80px） */}
      {(sm.phase === 'claim-selection' ||
        sm.phase === 'evidence-presentation' ||
        sm.phase === 'judging' ||
        sm.phase === 'wrong-feedback') && (
        <EvidenceSetTray
          cards={trayCards}
          mode={rebuttal.evidenceRequirement.mode}
          onDrop={sm.addEvidence}
          onRemove={sm.removeEvidence}
          onClear={sm.clearEvidence}
          onSubmit={handleSubmit}
          isSubmitDisabled={isSubmitDisabled}
        />
      )}

      {/* パテ太郎台詞エリア（下部最大120px） */}
      {dialogueText && <RebuttalDialogue text={dialogueText} onTextComplete={dialogueCallback} />}
    </div>
  )
}
