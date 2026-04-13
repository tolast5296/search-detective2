import { useState, useCallback, useEffect } from 'react'
import { useGameStore } from '@renderer/stores/gameStore'
import { findScene } from '@renderer/stores/novelSceneCache'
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
  const resetEpisode = useGameStore((s) => s.resetEpisode)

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

  const handleBackToTitle = useCallback(() => {
    setIsFadingOut(true)
    setTimeout(() => {
      resetEpisode(currentEpisode)
    }, 800) // --duration-deliberate
  }, [resetEpisode, currentEpisode])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        if (isTextComplete) {
          handleBackToTitle()
        } else {
          advanceLine()
        }
      }
    },
    [advanceLine, isTextComplete, handleBackToTitle],
  )

  const handleClick = useCallback(() => {
    if (!isTextComplete) {
      advanceLine()
    }
  }, [advanceLine, isTextComplete])

  if (!isEnding || lines.length === 0) return null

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
                handleBackToTitle()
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
