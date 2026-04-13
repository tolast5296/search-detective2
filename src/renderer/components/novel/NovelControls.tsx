import uiText from '@renderer/data/novel-ui-text.json'

interface NovelControlsProps {
  onAdvance: () => void
  onAutoToggle: () => void
  onSkip: () => void
  onBacklog: () => void
  isAutoMode: boolean
}

const t = uiText.novelControls

export function NovelControls({
  onAdvance,
  onAutoToggle,
  onSkip,
  onBacklog,
  isAutoMode,
}: NovelControlsProps): JSX.Element {
  return (
    <div className="novel-controls" role="toolbar" aria-label="ノベル操作">
      <button className="novel-controls__button" onClick={onAdvance} type="button">
        {t.advanceLabel}
      </button>
      <button
        className={`novel-controls__button${isAutoMode ? ' novel-controls__button--active' : ''}`}
        onClick={onAutoToggle}
        type="button"
        aria-pressed={isAutoMode}
      >
        {t.autoLabel}
      </button>
      <button className="novel-controls__button" onClick={onSkip} type="button">
        {t.skipLabel}
      </button>
      <button className="novel-controls__button" onClick={onBacklog} type="button">
        {t.backlogLabel}
      </button>
    </div>
  )
}
