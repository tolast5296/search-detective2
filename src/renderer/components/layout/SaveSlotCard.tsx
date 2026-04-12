import type { SaveSlotMeta } from '@common/ipc-types'
import { Button } from '@renderer/components/common/Button'
import uiText from '@renderer/data/save-load-ui-text.json'

interface SaveSlotCardProps {
  slot: SaveSlotMeta
  mode: 'save' | 'load'
  canSave: boolean
  onAction: () => void
}

export function SaveSlotCard({ slot, mode, canSave, onAction }: SaveSlotCardProps): JSX.Element {
  const isAutoSlot = slot.slotId === 0
  const slotLabel = isAutoSlot
    ? uiText.slot.autoSaveLabel
    : `${uiText.slot.manualSlotLabel} ${slot.slotId}`

  const isDisabled = mode === 'save' ? isAutoSlot || !canSave : slot.isEmpty

  return (
    <div
      className={`save-slot-card${slot.isEmpty ? ' save-slot-card--empty' : ''}${isDisabled ? ' save-slot-card--disabled' : ''}`}
    >
      <div className="save-slot-card__header">
        <span className="save-slot-card__label">{slotLabel}</span>
        {!slot.isEmpty && slot.episode != null && (
          <span className="save-slot-card__episode">
            {uiText.slot.episodePrefix}
            {slot.episode}
            {uiText.slot.episodeSuffix}
          </span>
        )}
      </div>

      {slot.isEmpty ? (
        <p className="save-slot-card__empty">{uiText.slot.emptySlot}</p>
      ) : (
        <div className="save-slot-card__meta">
          {slot.phase != null && (
            <span>
              {uiText.slot.phaseLabel} {slot.phase}
              {slot.subPhase ? ` / ${slot.subPhase}` : ''}
            </span>
          )}
          {slot.savedAt && <time dateTime={slot.savedAt}>{formatDateTime(slot.savedAt)}</time>}
          {slot.playTimeSeconds != null && (
            <span>
              {uiText.slot.playTimeLabel}: {formatPlayTime(slot.playTimeSeconds)}
            </span>
          )}
        </div>
      )}

      <div className="save-slot-card__action">
        <Button
          variant={mode === 'save' ? 'primary' : 'secondary'}
          onClick={onAction}
          disabled={isDisabled}
        >
          {mode === 'save' ? uiText.screen.tabSave : uiText.screen.tabLoad}
        </Button>
      </div>
    </div>
  )
}

function formatDateTime(iso: string): string {
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function formatPlayTime(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (h > 0) return `${h}h ${m}m`
  return `${m}m ${s}s`
}
