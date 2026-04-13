import { useCallback } from 'react'
import { useGameStore } from '@renderer/stores/gameStore'
import { findScene } from '@renderer/stores/novelSceneCache'
import { DialogueBox } from './DialogueBox'
import { ChoiceOverlay } from './ChoiceOverlay'
import { NovelControls } from './NovelControls'

export function NovelOverlay(): JSX.Element | null {
  const currentSceneId = useGameStore((s) => s.novel.currentSceneId)
  const currentLineIndex = useGameStore((s) => s.novel.currentLineIndex)
  const isAutoMode = useGameStore((s) => s.novel.isAutoMode)
  const phase = useGameStore((s) => s.phase.phase)
  const subPhase = useGameStore((s) => s.phase.subPhase)
  const advanceLine = useGameStore((s) => s.advanceLine)
  const selectChoice = useGameStore((s) => s.selectChoice)
  const setAutoMode = useGameStore((s) => s.setAutoMode)

  const handleAutoToggle = useCallback(() => {
    setAutoMode(!isAutoMode)
  }, [isAutoMode, setAutoMode])

  const handleSkip = useCallback(() => {
    advanceLine()
  }, [advanceLine])

  const handleBacklog = useCallback(() => {
    // バックログUI は後続Issueで実装。現時点ではスタブ
  }, [])

  if (!currentSceneId) return null

  const scene = findScene(currentSceneId)
  if (!scene) return null

  const currentLine = scene.lines[currentLineIndex]
  const isAtChoices =
    currentLineIndex >= scene.lines.length && scene.choices && scene.choices.length > 0

  const isPhase3B = phase === 3 && subPhase === 'ending'
  const overlayClass = `novel-overlay${isPhase3B ? ' novel-overlay--blur' : ''}`

  return (
    <div className={overlayClass}>
      <div className="novel-overlay__content">
        {currentLine && (
          <DialogueBox
            speaker={currentLine.speaker}
            text={currentLine.text}
            emotion={currentLine.emotion}
            onAdvance={advanceLine}
          />
        )}
        {isAtChoices && scene.choices && (
          <ChoiceOverlay choices={scene.choices} onSelect={selectChoice} />
        )}
        <NovelControls
          onAdvance={advanceLine}
          onAutoToggle={handleAutoToggle}
          onSkip={handleSkip}
          onBacklog={handleBacklog}
          isAutoMode={isAutoMode}
        />
      </div>
    </div>
  )
}
