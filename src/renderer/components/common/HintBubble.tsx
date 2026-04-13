import { useEffect, useRef, useCallback } from 'react'
import { useUiStore } from '@renderer/stores/uiStore'
import uiText from '@renderer/data/hint-ui-text.json'

const AUTO_DISMISS_MS = 5000

/**
 * ヒント表示コンポーネント（design_system.md §3.6 トースト準拠）
 *
 * パテ太郎アイコン（SVG 24px）+ ヒントテキストをトースト形式で表示する。
 * uiStore.hint.isVisible で表示制御。5秒後に自動消滅。
 */
export function HintBubble(): JSX.Element | null {
  const hint = useUiStore((s) => s.hint)
  const dismissHint = useUiStore((s) => s.dismissHint)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleDismiss = useCallback(() => {
    dismissHint()
  }, [dismissHint])

  useEffect(() => {
    if (!hint.isVisible) return

    timerRef.current = setTimeout(handleDismiss, AUTO_DISMISS_MS)
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [hint.isVisible, hint.text, handleDismiss])

  if (!hint.isVisible) return null

  const levelClass = hint.type === 'idle' ? 'hint-bubble--idle' : 'hint-bubble--concrete'

  return (
    <div
      className={`hint-bubble ${levelClass}`}
      role="status"
      aria-live="polite"
      aria-label={uiText.hintBubble.ariaLabel}
    >
      <svg
        className="hint-bubble__icon"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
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
      <span className="hint-bubble__text">{hint.text}</span>
      <button
        className="hint-bubble__dismiss"
        onClick={handleDismiss}
        aria-label={uiText.hintBubble.dismissAriaLabel}
        type="button"
      >
        ×
      </button>
    </div>
  )
}
