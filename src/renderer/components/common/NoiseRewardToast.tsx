import { useState, useEffect, useRef, useCallback } from 'react'
import uiText from '@renderer/data/free-investigation-ui-text.json'

const AUTO_DISMISS_MS = 5000
const ANIMATION_DURATION_MS = 240

interface NoiseRewardToastProps {
  message: string | null
  onDismiss: () => void
}

/**
 * ノイズレコード初閲覧時のコミカル報酬テキスト表示コンポーネント
 *
 * パテ太郎のコメントをトースト形式で表示する（design_system.md §3.6 準拠）。
 * 5秒後に自動消滅。手動クリックでも閉じ可能。
 */
export function NoiseRewardToast({
  message,
  onDismiss,
}: NoiseRewardToastProps): JSX.Element | null {
  const [mounted, setMounted] = useState(false)
  const [animating, setAnimating] = useState<'enter' | 'exit' | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const prevMessageRef = useRef<string | null>(null)

  const cleanup = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const handleDismiss = useCallback(() => {
    cleanup()
    setAnimating('exit')
    timerRef.current = setTimeout(() => {
      setMounted(false)
      setAnimating(null)
      onDismiss()
    }, ANIMATION_DURATION_MS)
  }, [cleanup, onDismiss])

  useEffect(() => {
    if (message && !prevMessageRef.current) {
      cleanup()
      setMounted(true)
      setAnimating('enter')
      const enterTimer = setTimeout(() => setAnimating(null), ANIMATION_DURATION_MS)
      timerRef.current = setTimeout(handleDismiss, AUTO_DISMISS_MS)
      return () => {
        clearTimeout(enterTimer)
      }
    } else if (!message && prevMessageRef.current) {
      cleanup()
      setAnimating('exit')
      timerRef.current = setTimeout(() => {
        setMounted(false)
        setAnimating(null)
      }, ANIMATION_DURATION_MS)
    }

    prevMessageRef.current = message
    return cleanup
  }, [message, cleanup, handleDismiss])

  if (!mounted) return null

  const isEntering = animating === 'enter'
  const isExiting = animating === 'exit'

  const style: React.CSSProperties = {
    position: 'fixed',
    top: 'var(--space-5, 24px)',
    right: 'var(--space-5, 24px)',
    transform: isEntering || isExiting ? 'translateY(-16px)' : 'translateY(0)',
    opacity: isEntering || isExiting ? 0 : 1,
    transition: `transform ${ANIMATION_DURATION_MS}ms cubic-bezier(0.2, 0, 0, 1), opacity ${ANIMATION_DURATION_MS}ms cubic-bezier(0.2, 0, 0, 1)`,
    zIndex: 'var(--z-toast, 1100)' as unknown as number,
    maxWidth: 360,
    padding: 'var(--space-3, 12px) var(--space-4, 16px)',
    backgroundColor: 'var(--color-ink-secondary, #2B2F4A)',
    color: 'var(--color-bg-base, #F5EFE0)',
    borderRadius: 'var(--radius-button, 4px)',
    fontFamily: 'var(--font-gothic, sans-serif)',
    fontSize: 'var(--font-size-sm, 14px)',
    boxShadow: 'var(--shadow-card, 0 2px 8px rgba(26, 26, 46, 0.08))',
    display: 'flex',
    alignItems: 'flex-start',
    gap: 'var(--space-2, 8px)',
    cursor: 'pointer',
  }

  return (
    <div
      className="noise-reward-toast"
      role="status"
      aria-live="polite"
      aria-label={uiText.toast.ariaLabel}
      style={style}
      onClick={handleDismiss}
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        style={{ flexShrink: 0 }}
      >
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
        <circle cx="12" cy="8" r="1.5" fill="currentColor" />
        <line
          x1="12"
          y1="11"
          x2="12"
          y2="17"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <span>{message}</span>
    </div>
  )
}
