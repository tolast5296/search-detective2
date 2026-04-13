import { useCallback, useState, useEffect } from 'react'

export type ClaimHighlightState =
  | 'default'
  | 'hover'
  | 'selected'
  | 'correct-selected'
  | 'wrong-selected'

interface ClaimHighlightProps {
  id: string
  text: string
  isDisabled: boolean
  visualState: ClaimHighlightState
  onSelect: (id: string) => void
}

const STYLES: Record<ClaimHighlightState, React.CSSProperties> = {
  default: {
    borderBottom: '1px dashed var(--color-accent-ai, #2E5077)',
    cursor: 'pointer',
    padding: '1px 2px',
    transition: 'all 160ms',
  },
  hover: {
    borderBottom: '2px solid var(--color-accent-ai, #2E5077)',
    backgroundColor: 'rgba(46, 80, 119, 0.08)',
    cursor: 'pointer',
    padding: '1px 2px',
    transition: 'all 160ms',
  },
  selected: {
    borderBottom: '2px solid var(--color-accent-ai, #2E5077)',
    backgroundColor: 'rgba(46, 80, 119, 0.15)',
    cursor: 'pointer',
    padding: '1px 2px',
    transition: 'all 160ms',
  },
  'correct-selected': {
    borderBottom: '2px solid var(--color-accent-wakakusa, #7A9E54)',
    backgroundColor: 'rgba(122, 158, 84, 0.15)',
    padding: '1px 2px',
    transition: 'all 160ms',
  },
  'wrong-selected': {
    borderBottom: '2px solid var(--color-accent-shu, #C8102E)',
    backgroundColor: 'rgba(200, 16, 46, 0.15)',
    padding: '1px 2px',
    transition: 'all 160ms',
  },
}

export function ClaimHighlight({
  id,
  text,
  isDisabled,
  visualState,
  onSelect,
}: ClaimHighlightProps): JSX.Element {
  const [isHovering, setIsHovering] = useState(false)
  const [flashState, setFlashState] = useState<ClaimHighlightState | null>(null)

  // wrong-selected のフラッシュ → default 復帰
  useEffect(() => {
    if (visualState === 'wrong-selected') {
      setFlashState('wrong-selected')
      const timer = setTimeout(() => setFlashState(null), 400)
      return () => clearTimeout(timer)
    }
    setFlashState(null)
  }, [visualState])

  const currentState = flashState ?? visualState

  const handleClick = useCallback(() => {
    if (isDisabled) return
    onSelect(id)
  }, [id, isDisabled, onSelect])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        if (!isDisabled) onSelect(id)
      }
    },
    [id, isDisabled, onSelect],
  )

  const effectiveState =
    isHovering && currentState === 'default' && !isDisabled ? 'hover' : currentState

  const style: React.CSSProperties = {
    ...STYLES[effectiveState],
    ...(isDisabled ? { opacity: 0.4, cursor: 'not-allowed', pointerEvents: 'none' } : {}),
    display: 'inline',
  }

  return (
    <span
      role="button"
      tabIndex={isDisabled ? -1 : 0}
      aria-pressed={currentState === 'selected' || currentState === 'correct-selected'}
      aria-disabled={isDisabled}
      aria-label={text}
      className="claim-highlight"
      style={style}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      {text}
    </span>
  )
}
