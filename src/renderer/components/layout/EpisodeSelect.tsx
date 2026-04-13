import { useState, useCallback, useEffect, useRef } from 'react'
import './EpisodeSelect.css'
import titleUiText from '@renderer/data/title-ui-text.json'

interface EpisodeInfo {
  number: number
  title: string
}

interface EpisodeSelectProps {
  unlockedEpisodes: Set<number>
  onSelectEpisode: (episodeNumber: number) => void
  onBack: () => void
}

const { episodeSelect } = titleUiText
const episodes: EpisodeInfo[] = episodeSelect.episodes

export function EpisodeSelect({
  unlockedEpisodes,
  onSelectEpisode,
  onBack,
}: EpisodeSelectProps): JSX.Element {
  const [focusedIndex, setFocusedIndex] = useState(0)
  const listRef = useRef<HTMLDivElement>(null)

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': {
          e.preventDefault()
          setFocusedIndex((prev) => (prev - 1 + episodes.length) % episodes.length)
          break
        }
        case 'ArrowDown': {
          e.preventDefault()
          setFocusedIndex((prev) => (prev + 1) % episodes.length)
          break
        }
        case 'Enter': {
          e.preventDefault()
          const ep = episodes[focusedIndex]
          if (unlockedEpisodes.has(ep.number)) {
            onSelectEpisode(ep.number)
          }
          break
        }
        case 'Escape': {
          e.preventDefault()
          onBack()
          break
        }
      }
    },
    [focusedIndex, unlockedEpisodes, onSelectEpisode, onBack],
  )

  useEffect(() => {
    const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>('[data-episode-card]')
    buttons?.[focusedIndex]?.focus()
  }, [focusedIndex])

  return (
    <div className="episode-select" onKeyDown={handleKeyDown}>
      <header className="episode-select__header">
        <button className="episode-select__back-button" onClick={onBack}>
          {episodeSelect.backButton}
        </button>
        <h2 className="episode-select__heading">{episodeSelect.heading}</h2>
      </header>
      <div className="episode-select__list" ref={listRef} role="list">
        {episodes.map((ep, index) => {
          const isUnlocked = unlockedEpisodes.has(ep.number)
          return (
            <button
              key={ep.number}
              className="episode-select__card"
              data-episode-card
              data-locked={!isUnlocked}
              disabled={!isUnlocked}
              onClick={() => onSelectEpisode(ep.number)}
              onFocus={() => setFocusedIndex(index)}
              tabIndex={focusedIndex === index ? 0 : -1}
              role="listitem"
              aria-label={isUnlocked ? `第${ep.number}話 ${ep.title}` : `第${ep.number}話 ロック中`}
            >
              <span className="episode-select__card-number">第{ep.number}話</span>
              <span className="episode-select__card-title">
                {isUnlocked ? ep.title : episodeSelect.lockedLabel}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
