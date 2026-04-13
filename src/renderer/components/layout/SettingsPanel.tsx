import { useEffect, useCallback } from 'react'
import { useUiStore } from '@renderer/stores/uiStore'
import { Button } from '@renderer/components/common/Button'
import { Select } from '@renderer/components/common/Select'
import type { TextSpeed } from '@common/types/ui'
import uiText from '@renderer/data/settings-ui-text.json'
import './SettingsPanel.css'

interface SettingsPanelProps {
  isOpen: boolean
  onClose: () => void
}

const TEXT_SPEED_OPTIONS = [
  { value: 'slow', label: uiText.textSpeed.slow },
  { value: 'normal', label: uiText.textSpeed.normal },
  { value: 'fast', label: uiText.textSpeed.fast },
]

export function SettingsPanel({ isOpen, onClose }: SettingsPanelProps): JSX.Element | null {
  const textSpeed = useUiStore((s) => s.settings.textSpeed)
  const masterVolume = useUiStore((s) => s.settings.masterVolume)
  const setTextSpeed = useUiStore((s) => s.setTextSpeed)
  const setMasterVolume = useUiStore((s) => s.setMasterVolume)

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  const handleTextSpeedChange = useCallback(
    (value: string) => {
      setTextSpeed(value as TextSpeed)
    },
    [setTextSpeed],
  )

  const handleVolumeChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setMasterVolume(Number(e.target.value))
    },
    [setMasterVolume],
  )

  if (!isOpen) return null

  return (
    <div
      className="settings-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={uiText.screen.title}
    >
      <div className="settings-modal">
        <header className="settings-modal__header">
          <h2 className="settings-modal__title">{uiText.screen.title}</h2>
          <button
            className="settings-modal__close"
            onClick={onClose}
            aria-label={uiText.screen.closeButton}
          >
            ✕
          </button>
        </header>

        <div className="settings-modal__body">
          <div className="settings-item">
            <label className="settings-item__label" htmlFor="settings-text-speed">
              {uiText.textSpeed.label}
            </label>
            <Select
              id="settings-text-speed"
              value={textSpeed}
              onChange={handleTextSpeedChange}
              options={TEXT_SPEED_OPTIONS}
              aria-label={uiText.textSpeed.label}
            />
          </div>

          <div className="settings-item">
            <label className="settings-item__label" htmlFor="settings-volume">
              {uiText.volume.label}
            </label>
            <div className="settings-item__slider-row">
              <input
                id="settings-volume"
                type="range"
                className="settings-slider"
                min={0}
                max={100}
                step={1}
                value={masterVolume}
                onChange={handleVolumeChange}
                aria-label={uiText.volume.label}
              />
              <span className="settings-item__value">{masterVolume}%</span>
            </div>
          </div>

          <div className="settings-item">
            <span className="settings-item__label">{uiText.hintMode.label}</span>
            <div className="settings-item__hint-mode">
              <span className="settings-item__hint-current">{uiText.hintMode.currentMode}</span>
              <p className="settings-item__hint-description">{uiText.hintMode.description}</p>
            </div>
          </div>
        </div>

        <footer className="settings-modal__footer">
          <Button variant="secondary" onClick={onClose}>
            {uiText.screen.closeButton}
          </Button>
        </footer>
      </div>
    </div>
  )
}
