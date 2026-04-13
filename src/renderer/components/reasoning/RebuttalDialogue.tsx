import { useState, useEffect, useRef, useCallback } from 'react'
import uiText from '@renderer/data/rebuttal-ui-text.json'

interface RebuttalDialogueProps {
  text: string
  onTextComplete: () => void
  showIcon?: boolean
}

const TEXT_SPEED = 40 // 文字/秒

export function RebuttalDialogue({
  text,
  onTextComplete,
  showIcon = true,
}: RebuttalDialogueProps): JSX.Element {
  const [displayedLength, setDisplayedLength] = useState(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const isCompleteRef = useRef(false)

  // テキストが変わるたびにリセット
  useEffect(() => {
    setDisplayedLength(0)
    isCompleteRef.current = false

    if (text.length === 0) {
      isCompleteRef.current = true
      onTextComplete()
      return
    }

    const msPerChar = 1000 / TEXT_SPEED
    intervalRef.current = setInterval(() => {
      setDisplayedLength((prev) => {
        const next = prev + 1
        if (next >= text.length) {
          if (intervalRef.current) clearInterval(intervalRef.current)
          if (!isCompleteRef.current) {
            isCompleteRef.current = true
            // コールバックは次のtickで呼ぶ（レンダリング中のsetState回避）
            setTimeout(onTextComplete, 0)
          }
          return text.length
        }
        return next
      })
    }, msPerChar)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [text, onTextComplete])

  // クリックまたはSpaceでテキスト送り完了
  const handleAdvance = useCallback(() => {
    if (displayedLength < text.length) {
      if (intervalRef.current) clearInterval(intervalRef.current)
      setDisplayedLength(text.length)
      if (!isCompleteRef.current) {
        isCompleteRef.current = true
        onTextComplete()
      }
    }
  }, [displayedLength, text.length, onTextComplete])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        handleAdvance()
      }
    },
    [handleAdvance],
  )

  return (
    <div
      className="rebuttal-dialogue"
      role="status"
      aria-live="polite"
      tabIndex={0}
      onClick={handleAdvance}
      onKeyDown={handleKeyDown}
      style={{
        maxHeight: 120,
        backgroundColor: 'var(--color-ink-primary, #1A1A2E)',
        color: 'var(--color-bg-base, #F5EFE0)',
        fontFamily: 'var(--font-mincho)',
        fontSize: 'var(--font-size-base, 16px)',
        fontWeight: 'var(--font-weight-regular, 400)' as unknown as number,
        lineHeight: 1.7,
        padding: 'var(--space-4, 16px)',
        display: 'flex',
        alignItems: 'flex-start',
        gap: 'var(--space-2, 8px)',
        cursor: displayedLength < text.length ? 'pointer' : 'default',
      }}
    >
      {showIcon && (
        <div
          className="rebuttal-dialogue__icon"
          style={{
            width: 24,
            height: 24,
            flexShrink: 0,
            borderRadius: '50%',
            backgroundColor: 'var(--color-accent-ai, #2E5077)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 12,
            color: '#fff',
          }}
          aria-hidden="true"
        >
          P
        </div>
      )}
      <div className="rebuttal-dialogue__text" style={{ flex: 1 }}>
        <div
          className="rebuttal-dialogue__speaker"
          style={{
            fontFamily: 'var(--font-gothic)',
            fontSize: 'var(--font-size-sm, 14px)',
            marginBottom: 4,
            opacity: 0.8,
          }}
        >
          {uiText.dialogue.speakerLabel}
        </div>
        <span>{text.slice(0, displayedLength)}</span>
        {displayedLength < text.length && <span style={{ opacity: 0.5 }}>|</span>}
      </div>
    </div>
  )
}
