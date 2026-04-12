import { useState, useEffect, useCallback } from 'react'
import { useGameStore } from '@renderer/stores/gameStore'
import { canSave } from '@renderer/logic/saveControl'
import { useSaveLoad } from '@renderer/hooks/useSaveLoad'
import { SaveSlotCard } from '@renderer/components/layout/SaveSlotCard'
import { Button } from '@renderer/components/common/Button'
import uiText from '@renderer/data/save-load-ui-text.json'

interface SaveLoadScreenProps {
  isOpen: boolean
  onClose: () => void
}

export function SaveLoadScreen({ isOpen, onClose }: SaveLoadScreenProps): JSX.Element | null {
  const [mode, setMode] = useState<'save' | 'load'>('save')
  const [confirmSlotId, setConfirmSlotId] = useState<number | null>(null)
  const { slots, isProcessing, save, load, refreshSlots } = useSaveLoad()
  const phase = useGameStore((s) => s.phase)
  const savable = canSave(phase)

  useEffect(() => {
    if (isOpen) {
      void refreshSlots()
    }
  }, [isOpen, refreshSlots])

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (confirmSlotId !== null) {
          setConfirmSlotId(null)
        } else {
          onClose()
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose, confirmSlotId])

  const handleSaveAction = useCallback(
    (slotId: number) => {
      const slot = slots.find((s) => s.slotId === slotId)
      if (slot && !slot.isEmpty) {
        setConfirmSlotId(slotId)
      } else {
        void save(slotId)
      }
    },
    [slots, save],
  )

  const handleConfirmOverwrite = useCallback(() => {
    if (confirmSlotId !== null) {
      void save(confirmSlotId)
      setConfirmSlotId(null)
    }
  }, [confirmSlotId, save])

  const handleAction = useCallback(
    (slotId: number) => {
      if (mode === 'save') {
        handleSaveAction(slotId)
      } else {
        void load(slotId)
      }
    },
    [mode, handleSaveAction, load],
  )

  if (!isOpen) return null

  return (
    <div
      className="save-load-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={uiText.screen.title}
    >
      <div className="save-load-modal">
        <header className="save-load-modal__header">
          <div className="save-load-modal__tabs" role="tablist">
            <button
              role="tab"
              aria-selected={mode === 'save'}
              className={`save-load-modal__tab${mode === 'save' ? ' save-load-modal__tab--active' : ''}`}
              onClick={() => setMode('save')}
            >
              {uiText.screen.tabSave}
            </button>
            <button
              role="tab"
              aria-selected={mode === 'load'}
              className={`save-load-modal__tab${mode === 'load' ? ' save-load-modal__tab--active' : ''}`}
              onClick={() => setMode('load')}
            >
              {uiText.screen.tabLoad}
            </button>
          </div>
          <button
            className="save-load-modal__close"
            onClick={onClose}
            aria-label={uiText.screen.closeButton}
          >
            ✕
          </button>
        </header>

        <div className="save-load-modal__slots">
          {slots.map((slot) => (
            <SaveSlotCard
              key={slot.slotId}
              slot={slot}
              mode={mode}
              canSave={savable}
              onAction={() => handleAction(slot.slotId)}
            />
          ))}
        </div>

        {isProcessing && <div className="save-load-modal__processing" aria-live="polite" />}

        {confirmSlotId !== null && (
          <div className="save-load-confirm-overlay">
            <div className="save-load-confirm" role="alertdialog">
              <p>{uiText.confirm.overwriteMessage}</p>
              <div className="save-load-confirm__actions">
                <Button variant="primary" onClick={handleConfirmOverwrite}>
                  {uiText.confirm.confirmButton}
                </Button>
                <Button variant="secondary" onClick={() => setConfirmSlotId(null)}>
                  {uiText.confirm.cancelButton}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
