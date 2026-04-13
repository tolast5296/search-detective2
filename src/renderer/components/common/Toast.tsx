import { useState, useEffect, useRef, useCallback } from 'react'
import { useUiStore } from '@renderer/stores/uiStore'

const ANIMATION_DURATION_MS = 240

/**
 * トースト通知コンポーネント（design_system.md §3.6 準拠）
 *
 * uiStore.toast.isVisible で表示制御。画面下部中央にスライドイン表示。
 * isVisible が false に変わった後、アニメーション完了後にDOMから除去する。
 */
export function Toast(): JSX.Element | null {
  const toast = useUiStore((s) => s.toast)
  const [mounted, setMounted] = useState(false)
  const [animating, setAnimating] = useState<'enter' | 'exit' | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const prevVisibleRef = useRef(false)

  const cleanup = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  useEffect(() => {
    if (toast.isVisible && !prevVisibleRef.current) {
      cleanup()
      setMounted(true)
      setAnimating('enter')
      timerRef.current = setTimeout(() => {
        setAnimating(null)
      }, ANIMATION_DURATION_MS)
    } else if (!toast.isVisible && prevVisibleRef.current) {
      cleanup()
      setAnimating('exit')
      timerRef.current = setTimeout(() => {
        setMounted(false)
        setAnimating(null)
      }, ANIMATION_DURATION_MS)
    }

    prevVisibleRef.current = toast.isVisible

    return cleanup
  }, [toast.isVisible, cleanup])

  if (!mounted) return null

  const isEntering = animating === 'enter'
  const isExiting = animating === 'exit'

  const style: React.CSSProperties = {
    position: 'fixed',
    bottom: 'var(--space-5, 24px)',
    left: '50%',
    transform: isEntering || isExiting ? 'translate(-50%, 16px)' : 'translate(-50%, 0)',
    opacity: isEntering || isExiting ? 0 : 1,
    transition: `transform ${ANIMATION_DURATION_MS}ms cubic-bezier(0.2, 0, 0, 1), opacity ${ANIMATION_DURATION_MS}ms cubic-bezier(0.2, 0, 0, 1)`,
    zIndex: 'var(--z-toast, 1100)' as unknown as number,
    maxWidth: 400,
    padding: 'var(--space-2, 8px) var(--space-4, 16px)',
    backgroundColor: 'var(--color-ink-secondary, #2B2F4A)',
    color: 'var(--color-bg-base, #F5EFE0)',
    borderRadius: 'var(--radius-button, 4px)',
    fontFamily: 'var(--font-gothic, sans-serif)',
    fontSize: 'var(--font-size-sm, 14px)',
    boxShadow: 'var(--shadow-card, 0 2px 8px rgba(26, 26, 46, 0.08))',
    pointerEvents: 'none',
  }

  return (
    <div className="toast" role="status" aria-live="polite" style={style}>
      {toast.message}
    </div>
  )
}
