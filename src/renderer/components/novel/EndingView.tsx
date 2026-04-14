import { useState, useCallback, useEffect } from 'react'
import { useGameStore } from '@renderer/stores/gameStore'
import { useSearchStore } from '@renderer/stores/searchStore'
import { findScene } from '@renderer/stores/novelSceneCache'
import { calculateEvaluation } from '@renderer/logic/evaluation'
import endingUiText from '@renderer/data/ending-ui-text.json'
import './EndingView.css'

const { endingView } = endingUiText

/**
 * エンディング画面（SC-STORY-04）
 *
 * phase.subPhase === 'ending' 時に表示される。
 * おっふ演出完了後にフェードインし、エンディングテキストをテキスト送り形式で表示する。
 * テキスト完了後に「エピソードクリア」表示と「タイトルへ戻る」ボタンを表示する。
 */
export function EndingView(): JSX.Element | null {
  const subPhase = useGameStore((s) => s.phase.subPhase)
  const currentEpisode = useGameStore((s) => s.phase.currentEpisode)
  const hasEvaluation = useGameStore((s) => s.evaluation !== null)

  const [lineIndex, setLineIndex] = useState(0)
  const [isTextComplete, setIsTextComplete] = useState(false)
  const [isFadingOut, setIsFadingOut] = useState(false)

  const isEnding = subPhase === 'ending'

  // エンディングシーンを取得
  const endingSceneId = `ep${currentEpisode}-ending`
  const scene = isEnding ? findScene(endingSceneId) : undefined
  const lines = scene?.lines ?? []

  // フェーズ変更時にリセット
  useEffect(() => {
    if (isEnding) {
      setLineIndex(0)
      setIsTextComplete(false)
      setIsFadingOut(false)
    }
  }, [isEnding])

  const advanceLine = useCallback(() => {
    if (isFadingOut) return

    if (isTextComplete) return

    if (lineIndex < lines.length - 1) {
      setLineIndex((prev) => prev + 1)
    } else {
      setIsTextComplete(true)
    }
  }, [lineIndex, lines.length, isTextComplete, isFadingOut])

  /** エンディング完了 → 評価算出 → レポート表示 */
  const handleShowReport = useCallback(() => {
    const gameState = useGameStore.getState()
    const searchState = useSearchStore.getState()
    const { progress } = gameState
    const totalRecords = searchState.allRecords.length
    const searchCount = searchState.searchHistory.length
    const correctEliminations = gameState.hypotheses.eliminatedStack.length
    const totalEliminationAttempts = Math.max(correctEliminations, 1)
    const wrongRebuttalAttempts = gameState.activeRebuttal?.wrongAttempts ?? 0
    const correctAnswers = correctEliminations + (wrongRebuttalAttempts === 0 ? 1 : 0)
    const totalAttempts = totalEliminationAttempts + 1 + wrongRebuttalAttempts

    const metrics = calculateEvaluation({
      recordsViewed: progress.viewedRecordIds.length,
      totalRecords,
      correctAnswers,
      totalAttempts,
      searchCount,
      baselineSearchCount: 10,
      freeDiscoveries: 0,
    })
    useGameStore.getState().setEvaluation(metrics)
    setIsFadingOut(true)
  }, [])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        if (isTextComplete) {
          handleShowReport()
        } else {
          advanceLine()
        }
      }
    },
    [advanceLine, isTextComplete, handleShowReport],
  )

  const handleClick = useCallback(() => {
    if (!isTextComplete) {
      advanceLine()
    }
  }, [advanceLine, isTextComplete])

  if (!isEnding || lines.length === 0 || hasEvaluation) return null

  const currentLine = lines[lineIndex]

  return (
    <div
      className={`ending-view${isFadingOut ? ' ending-view--fade-out' : ''}`}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      aria-label="エンディング画面"
    >
      <div className="ending-view__content">
        {currentLine && (
          <div className="ending-view__dialogue">
            {currentLine.speaker && (
              <span className="ending-view__speaker">{currentLine.speaker}</span>
            )}
            <p className="ending-view__text">{currentLine.text}</p>
          </div>
        )}

        {isTextComplete && (
          <div className="ending-view__clear">
            <p className="ending-view__clear-label">{endingView.episodeClear}</p>
            <button
              className="ending-view__back-button"
              onClick={(e) => {
                e.stopPropagation()
                handleShowReport()
              }}
              type="button"
            >
              {endingView.backToTitle}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
