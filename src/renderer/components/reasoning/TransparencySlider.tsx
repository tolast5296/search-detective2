import { useCallback } from 'react'
import uiText from '@renderer/data/cross-reference-ui-text.json'

interface TransparencySliderProps {
  value: number
  onChange: (percent: number) => void
}

export function TransparencySlider({ value, onChange }: TransparencySliderProps): JSX.Element {
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange(Number(e.target.value))
    },
    [onChange],
  )

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'ArrowLeft') {
        onChange(Math.max(0, value - 1))
        e.preventDefault()
      } else if (e.key === 'ArrowRight') {
        onChange(Math.min(100, value + 1))
        e.preventDefault()
      }
    },
    [onChange, value],
  )

  return (
    <div className="transparency-slider">
      <label className="transparency-slider__label" htmlFor="opacity-slider">
        {uiText.visual.opacityLabel}
      </label>
      <div className="transparency-slider__track-container">
        <span className="transparency-slider__bound">0%</span>
        <input
          id="opacity-slider"
          type="range"
          className="transparency-slider__input"
          min={0}
          max={100}
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          aria-label={uiText.visual.opacityLabel}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={value}
        />
        <span className="transparency-slider__bound">100%</span>
      </div>
      <span className="transparency-slider__value">{value}%</span>
    </div>
  )
}
