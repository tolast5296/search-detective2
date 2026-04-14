import { useState, useCallback, useMemo, useEffect } from 'react'
import type { ComparisonAnswer, CircleAnnotation, VisualComparisonData } from '@common/game-types'
import { useGameStore } from '@renderer/stores/gameStore'
import { Button } from '@renderer/components/common/Button'
import { ComparisonTable } from '@renderer/components/reasoning/ComparisonTable'
import { ResultSummaryDialog } from '@renderer/components/reasoning/ResultSummaryDialog'
import { TransparencySlider } from '@renderer/components/reasoning/TransparencySlider'
import { CircleAnnotationLayer } from '@renderer/components/reasoning/CircleAnnotationLayer'
import uiText from '@renderer/data/cross-reference-ui-text.json'

const IMAGE_VIEWER_WIDTH = 600
const IMAGE_VIEWER_HEIGHT = 400

export function VisualComparisonView(): JSX.Element | null {
  const activeSession = useGameStore((s) => s.crossReference.activeSession)
  const setRowJudgment = useGameStore((s) => s.setRowJudgment)
  const completeCrossReference = useGameStore((s) => s.completeCrossReference)
  const closeCrossReference = useGameStore((s) => s.closeCrossReference)
  const setVisualOpacity = useGameStore((s) => s.setVisualOpacity)
  const setVisualOverlayMode = useGameStore((s) => s.setVisualOverlayMode)
  const switchVisualTab = useGameStore((s) => s.switchVisualTab)
  const addAnnotation = useGameStore((s) => s.addAnnotation)
  const removeAnnotation = useGameStore((s) => s.removeAnnotation)

  const [judgments, setJudgments] = useState<Map<string, ComparisonAnswer>>(new Map())
  const [consecutiveErrors, setConsecutiveErrors] = useState<Map<string, number>>(new Map())
  const [showResultDialog, setShowResultDialog] = useState(false)

  const visualData: VisualComparisonData | undefined = activeSession?.visualData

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

      setJudgments((prev) => new Map(prev).set(rowId, judgment))
      setRowJudgment(rowId, judgment)

      const prevErrors = consecutiveErrors.get(rowId) ?? 0
      setConsecutiveErrors((prev) => {
        const next = new Map(prev)
        next.set(rowId, prev.has(rowId) ? prevErrors : 0)
        return next
      })
    },
    [activeSession, consecutiveErrors, setRowJudgment],
  )

  const handleComplete = useCallback(() => {
    setShowResultDialog(true)
  }, [])

  const handleAddToBoard = useCallback(() => {
    const resultCardId = `cr-visual-${Date.now()}`
    completeCrossReference(resultCardId)
    setShowResultDialog(false)
  }, [completeCrossReference])

  const handleBack = useCallback(() => {
    closeCrossReference()
  }, [closeCrossReference])

  const handleCloseDialog = useCallback(() => {
    setShowResultDialog(false)
  }, [])

  const handleOpacityChange = useCallback(
    (percent: number) => {
      setVisualOpacity(percent)
    },
    [setVisualOpacity],
  )

  const handleToggleOverlay = useCallback(() => {
    if (!visualData) return
    const newMode = visualData.overlayMode === 'side-by-side' ? 'overlay' : 'side-by-side'
    setVisualOverlayMode(newMode)
  }, [visualData, setVisualOverlayMode])

  const handleTabSwitch = useCallback(
    (index: number) => {
      switchVisualTab(index)
    },
    [switchVisualTab],
  )

  const handleAddAnnotation = useCallback(
    (annotation: CircleAnnotation) => {
      addAnnotation(annotation)
    },
    [addAnnotation],
  )

  const handleRemoveAnnotation = useCallback(
    (annotationId: string) => {
      removeAnnotation(annotationId)
    },
    [removeAnnotation],
  )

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

  if (!activeSession || !visualData) return null

  const currentRightImage = visualData.rightImageRefs[visualData.currentRightIndex] ?? ''
  const summary = `${uiText.footer.matchLabel}${progressCounts.match} / ${uiText.footer.mismatchLabel}${progressCounts.mismatch} / ${uiText.footer.unknownLabel}${progressCounts.unknown}`

  return (
    <div className="visual-comparison-view">
      {/* ヘッダーバー */}
      <div className="visual-comparison-view__header">
        <Button variant="ghost" onClick={handleBack} aria-label={uiText.header.backButton}>
          {uiText.header.backButton}
        </Button>
        <span className="visual-comparison-view__mode-label">
          {uiText.header.modeLabels.visual}
        </span>
        <Button variant="primary" onClick={handleComplete} disabled={!allJudged}>
          {uiText.header.generateButton}
        </Button>
      </div>

      {/* 画像ビューワー（60%） */}
      <div className="visual-comparison-view__image-area">
        {/* タブバー（複数右画像がある場合） */}
        {visualData.rightImageRefs.length > 1 && (
          <div className="visual-comparison-view__tab-bar" role="tablist">
            {visualData.rightImageRefs.map((ref, i) => (
              <button
                key={ref}
                role="tab"
                aria-selected={i === visualData.currentRightIndex}
                className={`visual-comparison-view__tab ${i === visualData.currentRightIndex ? 'visual-comparison-view__tab--active' : ''}`}
                onClick={() => handleTabSwitch(i)}
              >
                {ref
                  .split('/')
                  .pop()
                  ?.replace(/\.[^.]+$/, '') ?? `画像${i + 1}`}
              </button>
            ))}
          </div>
        )}

        {/* レコード情報ヘッダー */}
        <div className="visual-comparison-view__record-headers">
          <span className="visual-comparison-view__record-label">{activeSession.leftRecordId}</span>
          <span className="visual-comparison-view__record-label">
            {activeSession.rightRecordId}
          </span>
        </div>

        {/* 画像表示エリア */}
        <div
          className={`visual-comparison-view__images ${visualData.overlayMode === 'overlay' ? 'visual-comparison-view__images--overlay' : 'visual-comparison-view__images--side-by-side'}`}
        >
          {visualData.overlayMode === 'side-by-side' ? (
            <>
              <div className="visual-comparison-view__image-container">
                <img
                  src={visualData.leftImageRef}
                  alt={`${activeSession.leftRecordId} 意匠画像`}
                  className="visual-comparison-view__image"
                  draggable={false}
                />
              </div>
              <div className="visual-comparison-view__image-container">
                <img
                  src={currentRightImage}
                  alt={`${activeSession.rightRecordId} 意匠画像`}
                  className="visual-comparison-view__image"
                  draggable={false}
                />
              </div>
            </>
          ) : (
            <div className="visual-comparison-view__overlay-container">
              <img
                src={visualData.leftImageRef}
                alt={`${activeSession.leftRecordId} 意匠画像`}
                className="visual-comparison-view__image visual-comparison-view__image--base"
                draggable={false}
              />
              <img
                src={currentRightImage}
                alt={`${activeSession.rightRecordId} 意匠画像`}
                className="visual-comparison-view__image visual-comparison-view__image--overlay"
                style={{ opacity: visualData.opacityPercent / 100 }}
                draggable={false}
              />
            </div>
          )}

          {/* 丸囲みアノテーションレイヤー */}
          <CircleAnnotationLayer
            annotations={visualData.annotations}
            onAdd={handleAddAnnotation}
            onRemove={handleRemoveAnnotation}
            width={IMAGE_VIEWER_WIDTH}
            height={IMAGE_VIEWER_HEIGHT}
          />
        </div>

        {/* コントロールバー */}
        <div className="visual-comparison-view__controls">
          <Button
            variant="ghost"
            onClick={handleToggleOverlay}
            aria-label={
              visualData.overlayMode === 'side-by-side'
                ? uiText.visual.overlay
                : uiText.visual.sideBySide
            }
          >
            {visualData.overlayMode === 'side-by-side'
              ? uiText.visual.overlay
              : uiText.visual.sideBySide}
          </Button>

          {visualData.overlayMode === 'overlay' && (
            <TransparencySlider value={visualData.opacityPercent} onChange={handleOpacityChange} />
          )}

          <span className="visual-comparison-view__annotation-count">
            {uiText.visual.annotationTool}: {visualData.annotations.length}/10
          </span>
        </div>
      </div>

      {/* 対比テーブル（40%） */}
      <div className="visual-comparison-view__table-area">
        <ComparisonTable
          leftLabel={activeSession.leftRecordId}
          rightLabel={activeSession.rightRecordId}
          rows={activeSession.rows}
          judgments={judgments}
          consecutiveErrors={consecutiveErrors}
          onJudge={handleJudge}
        />
      </div>

      {/* フッターバー */}
      <div className="visual-comparison-view__footer">
        <span className="visual-comparison-view__progress">
          <span className="visual-comparison-view__progress-match">
            {uiText.footer.matchLabel}
            {progressCounts.match}
          </span>
          {' / '}
          <span className="visual-comparison-view__progress-mismatch">
            {uiText.footer.mismatchLabel}
            {progressCounts.mismatch}
          </span>
          {' / '}
          <span className="visual-comparison-view__progress-unknown">
            {uiText.footer.unknownLabel}
            {progressCounts.unknown}
          </span>
          {' / '}
          <span className="visual-comparison-view__progress-unjudged">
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
          resultCardTexts={[]}
          onAddToBoard={handleAddToBoard}
          onClose={handleCloseDialog}
        />
      )}
    </div>
  )
}
