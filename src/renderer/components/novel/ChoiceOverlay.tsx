import { useState, useCallback } from 'react'
import type { Choice } from '@common/types/novel'

interface ChoiceOverlayProps {
  choices: Choice[]
  onSelect: (choiceId: string) => void
}

export function ChoiceOverlay({ choices, onSelect }: ChoiceOverlayProps): JSX.Element {
  const [focusedIndex, setFocusedIndex] = useState(0)

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
          e.preventDefault()
          setFocusedIndex((prev) => (prev > 0 ? prev - 1 : choices.length - 1))
          break
        case 'ArrowDown':
          e.preventDefault()
          setFocusedIndex((prev) => (prev < choices.length - 1 ? prev + 1 : 0))
          break
        case 'Enter':
          e.preventDefault()
          onSelect(choices[focusedIndex].id)
          break
      }
    },
    [choices, focusedIndex, onSelect],
  )

  return (
    <div className="choice-overlay" role="listbox" aria-label="選択肢" onKeyDown={handleKeyDown}>
      {choices.map((choice, index) => (
        <button
          key={choice.id}
          className={`choice-overlay__item${choice.isSpecial ? ' choice-overlay__item--special' : ''}${index === focusedIndex ? ' choice-overlay__item--focused' : ''}`}
          onClick={() => onSelect(choice.id)}
          role="option"
          aria-selected={index === focusedIndex}
          tabIndex={index === focusedIndex ? 0 : -1}
        >
          {choice.label}
        </button>
      ))}
    </div>
  )
}
