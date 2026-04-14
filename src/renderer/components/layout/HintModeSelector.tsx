import { useCallback } from 'react'
import type { HintMode } from '@common/game-types'
import uiText from '@renderer/data/settings-ui-text.json'
import './HintModeSelector.css'

interface HintModeSelectorProps {
  value: HintMode
  onChange: (mode: HintMode) => void
}

const HINT_MODES: Array<{ mode: HintMode; icon: string }> = [
  { mode: 'partner', icon: '🤝' },
  { mode: 'solo', icon: '🔍' },
  { mode: 'none', icon: '🚫' },
]

export function HintModeSelector({ value, onChange }: HintModeSelectorProps): JSX.Element {
  const handleChange = useCallback(
    (mode: HintMode) => {
      onChange(mode)
    },
    [onChange],
  )

  return (
    <div className="hint-mode-selector" role="radiogroup" aria-label={uiText.hintMode.label}>
      {HINT_MODES.map(({ mode, icon }) => {
        const modeText = uiText.hintMode[mode]
        const isSelected = value === mode
        return (
          <label
            key={mode}
            className={`hint-mode-card ${isSelected ? 'hint-mode-card--selected' : ''}`}
          >
            <input
              type="radio"
              name="hintMode"
              value={mode}
              checked={isSelected}
              onChange={() => handleChange(mode)}
              className="hint-mode-card__input"
            />
            <span className="hint-mode-card__icon" aria-hidden="true">
              {icon}
            </span>
            <span className="hint-mode-card__name">{modeText.name}</span>
            <span className="hint-mode-card__description">{modeText.description}</span>
          </label>
        )
      })}
    </div>
  )
}
