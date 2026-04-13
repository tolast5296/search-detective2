import { useEffect, useState, useCallback, useMemo, useRef } from 'react'
import './TitleScreen.css'
import titleUiText from '@renderer/data/title-ui-text.json'
import type { SaveSlotMeta } from '@common/ipc-types'

interface TitleScreenProps {
  onNewGame: () => void
  onContinue: () => void
  onSettings: () => void
  onQuit: () => void
}

const { titleScreen } = titleUiText

export function TitleScreen({
  onNewGame,
  onContinue,
  onSettings,
  onQuit,
}: TitleScreenProps): JSX.Element {
  const [hasSaveData, setHasSaveData] = useState(false)
  const [focusedIndex, setFocusedIndex] = useState(0)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    window.api.saveList().then((result) => {
      if (result.success) {
        const hasData = result.data.some((slot: SaveSlotMeta) => !slot.isEmpty)
        setHasSaveData(hasData)
      }
    })
  }, [])

  const menuItems = useMemo(
    () => [
      { label: titleScreen.menuItems.newGame, action: onNewGame, disabled: false },
      { label: titleScreen.menuItems.continueGame, action: onContinue, disabled: !hasSaveData },
      { label: titleScreen.menuItems.settings, action: onSettings, disabled: false },
      { label: titleScreen.menuItems.quit, action: onQuit, disabled: false },
    ],
    [onNewGame, onContinue, onSettings, onQuit, hasSaveData],
  )

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': {
          e.preventDefault()
          setFocusedIndex((prev) => (prev - 1 + menuItems.length) % menuItems.length)
          break
        }
        case 'ArrowDown': {
          e.preventDefault()
          setFocusedIndex((prev) => (prev + 1) % menuItems.length)
          break
        }
        case 'Enter': {
          e.preventDefault()
          const item = menuItems[focusedIndex]
          if (!item.disabled) {
            item.action()
          }
          break
        }
      }
    },
    [focusedIndex, menuItems],
  )

  useEffect(() => {
    const buttons = menuRef.current?.querySelectorAll<HTMLButtonElement>('[data-menu-item]')
    buttons?.[focusedIndex]?.focus()
  }, [focusedIndex])

  return (
    <div className="title-screen" onKeyDown={handleKeyDown}>
      <h1 className="title-screen__game-title">{titleScreen.gameTitle}</h1>
      <nav className="title-screen__menu" ref={menuRef} aria-label="メインメニュー">
        {menuItems.map((item, index) => (
          <button
            key={item.label}
            className="title-screen__menu-item"
            data-menu-item
            data-active={focusedIndex === index}
            disabled={item.disabled}
            onClick={item.action}
            onFocus={() => setFocusedIndex(index)}
            tabIndex={focusedIndex === index ? 0 : -1}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  )
}
