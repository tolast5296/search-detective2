import { useState, useCallback, useMemo, useEffect } from 'react'
import type { ComparisonAnswer, TimelineGapHighlight } from '@common/game-types'
import { useGameStore } from '@renderer/stores/gameStore'
import { Button } from '@renderer/components/common/Button'
import { ComparisonTable } from '@renderer/components/reasoning/ComparisonTable'
import { TimelineComparisonView } from '@renderer/components/reasoning/TimelineComparisonView'
import { ResultSummaryDialog } from '@renderer/components/reasoning/ResultSummaryDialog'
import { VisualComparisonView } from '@renderer/components/reasoning/VisualComparisonView'
import uiText from '@renderer/data/cross-reference-ui-text.json'

export function CrossReferenceView(): JSX.Element | null {
  const activeSession = useGameStore((s) => s.crossReference.activeSession)
  const setRowJudgment = useGameStore((s) => s.setRowJudgment)
  const completeCrossReference = useGameStore((s) => s.completeCrossReference)
  const closeCrossReference = useGameStore((s) => s.closeCrossReference)
  const addFactCard = useGameStore((s) => s.addFactCard)

  const [judgments, setJudgments] = useState<Map<string, ComparisonAnswer>>(new Map())
  const [consecutiveErrors, setConsecutiveErrors] = useState<Map<string, number>>(new Map())
  const [showResultDialog, setShowResultDialog] = useState(false)
  const [comparisonDef] = useState<{ resultCardTexts: string[] } | null>(null)

  // セッション変更時にローカル状態をリセット
  useEffect(() => {
    setJudgments(new Map())
    setConsecutiveErrors(new Map())
    setShowResultDialog(false)
  }, [activeSession?.leftRecordId, activeSession?.rightRecordId])

  const allJudged = useMemo(() => {
    if (!activeSession) return false
    return (
      activeSession.rows.length > 0 && activeSession.rows.every((_, i) => judgments.has(String(i)))
    )
  }, [activeSession, judgments])

  const progressCounts = useMemo(() => {
    let match = 0
    let mismatch = 0
    let unknown = 0
    judgments.forEach((j) => {
      if (j === 'match') match++
      if (j === 'mismatch') mismatch++
      if (j === 'unknown') unknown++
    })
    const total = activeSession?.rows.length ?? 0
    const unjudged = total - match - mismatch - unknown
    return { match, mismatch, unknown, unjudged }
  }, [judgments, activeSession])

  const handleJudge = useCallback(
    (rowId: string, judgment: ComparisonAnswer) => {
      if (!activeSession) return

      const rowIndex = parseInt(rowId, 10)
      const row = activeSession.rows[rowIndex]
      if (!row) return

      const prevErrors = consecutiveErrors.get(rowId) ?? 0

      setJudgments((prev) => new Map(prev).set(rowId, judgment))
      setRowJudgment(rowId, judgment)

      setConsecutiveErrors((prev) => {
        const next = new Map(prev)
        next.set(rowId, prev.has(rowId) ? prevErrors : 0)
        return next
      })
    },
    [activeSession, consecutiveErrors, setRowJudgment],
  )

  const handleGapClick = useCallback(
    (gap: TimelineGapHighlight) => {
      if (!activeSession) return
      addFactCard({
        id: `gap-${gap.startDateValue}-${gap.endDateValue}`,
        category: 'date',
        value: `この期間に注目: ${gap.label}`,
        sourceRecordId: activeSession.leftRecordId,
        sourceField: 'timeline-gap',
        position: { x: 400, y: 300 },
        isSelected: false,
      })
    },
    [activeSession, addFactCard],
  )

  const handleComplete = useCallback(() => {
    setShowResultDialog(true)
  }, [])

  const handleAddToBoard = useCallback(() => {
    const resultCardId = `cr-${Date.now()}`
    completeCrossReference(resultCardId)
    setShowResultDialog(false)
  }, [completeCrossReference])

  const handleBack = useCallback(() => {
    closeCrossReference()
  }, [closeCrossReference])

  const handleCloseDialog = useCallback(() => {
    setShowResultDialog(false)
  }, [])

  // ESCキーで戻る
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showResultDialog) {
          setShowResultDialog(false)
        } else {
          closeCrossReference()
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [showResultDialog, closeCrossReference])

  if (!activeSession) return null

  // ビジュアル対比モードの場合はVisualComparisonViewに委譲
  if (activeSession.mode === 'visual') {
    return <VisualComparisonView />
  }

  const summary = `${uiText.footer.matchLabel}${progressCounts.match} / ${uiText.footer.mismatchLabel}${progressCounts.mismatch} / ${uiText.footer.unknownLabel}${progressCounts.unknown}`

  return (
    <div className="cross-reference-view">
      {/* ヘッダーバー */}
      <div className="cross-reference-view__header">
        <Button variant="ghost" onClick={handleBack} aria-label={uiText.header.backButton}>
          {uiText.header.backButton}
        </Button>
        <span className="cross-reference-view__mode-label">
          {activeSession.mode === 'timeline'
            ? uiText.header.modeLabels.timeline
            : uiText.header.modeLabels.text}
        </span>
        <Button variant="primary" onClick={handleComplete} disabled={!allJudged}>
          {uiText.header.generateButton}
        </Button>
      </div>

      {/* 対比コンテンツ */}
      <div className="cross-reference-view__body">
        {activeSession.mode === 'timeline' ? (
          <TimelineComparisonView
            leftLabel={activeSession.leftRecordId}
            rightLabel={activeSession.rightRecordId}
            timelineEvents={activeSession.timelineEvents ?? []}
            gapHighlights={activeSession.gapHighlights ?? []}
            rows={activeSession.rows}
            judgments={judgments}
            consecutiveErrors={consecutiveErrors}
            onJudge={handleJudge}
            onGapClick={handleGapClick}
          />
        ) : (
          <ComparisonTable
            leftLabel={activeSession.leftRecordId}
            rightLabel={activeSession.rightRecordId}
            rows={activeSession.rows}
            judgments={judgments}
            consecutiveErrors={consecutiveErrors}
            onJudge={handleJudge}
          />
        )}
      </div>

      {/* フッターバー */}
      <div className="cross-reference-view__footer">
        <span className="cross-reference-view__progress">
          <span className="cross-reference-view__progress-match">
            {uiText.footer.matchLabel}
            {progressCounts.match}
          </span>
          {' / '}
          <span className="cross-reference-view__progress-mismatch">
            {uiText.footer.mismatchLabel}
            {progressCounts.mismatch}
          </span>
          {' / '}
          <span className="cross-reference-view__progress-unknown">
            {uiText.footer.unknownLabel}
            {progressCounts.unknown}
          </span>
          {' / '}
          <span className="cross-reference-view__progress-unjudged">
            {uiText.footer.unjudgedLabel}
            {progressCounts.unjudged}
          </span>
        </span>
        <Button variant="primary" onClick={handleComplete} disabled={!allJudged}>
          {uiText.footer.completeButton}
        </Button>
      </div>

      {/* 結果サマリーダイアログ */}
      {showResultDialog && (
        <ResultSummaryDialog
          summary={summary}
          resultCardTexts={comparisonDef?.resultCardTexts ?? []}
          onAddToBoard={handleAddToBoard}
          onClose={handleCloseDialog}
        />
      )}
    </div>
  )
}
