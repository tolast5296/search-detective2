import { useCallback } from 'react'

interface DialogueBoxProps {
  speaker: string
  text: string
  emotion?: string
  onAdvance: () => void
}

export function DialogueBox({ speaker, text, emotion, onAdvance }: DialogueBoxProps): JSX.Element {
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        onAdvance()
      }
    },
    [onAdvance],
  )

  return (
    <div
      className="dialogue-box"
      onClick={onAdvance}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      aria-live="polite"
    >
      {speaker && (
        <div className="dialogue-box__speaker">
          <span className="dialogue-box__speaker-badge">{speaker}</span>
          {emotion && (
            <span className="dialogue-box__emotion" aria-hidden="true">
              {emotion}
            </span>
          )}
        </div>
      )}
      <p className="dialogue-box__text">{text}</p>
    </div>
  )
}
