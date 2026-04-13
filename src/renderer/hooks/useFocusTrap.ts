import { useEffect, useRef, type RefObject } from 'react'

/** フォーカス可能な要素のセレクタ */
const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'textarea:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

/**
 * フォーカストラップフック
 *
 * モーダル表示時にフォーカスをコンテナ内に閉じ込め、
 * モーダル閉じ時にフォーカスを元の位置に復帰する。
 *
 * @param containerRef - フォーカスを閉じ込める要素の ref
 * @param isActive - トラップが有効かどうか
 */
export function useFocusTrap(containerRef: RefObject<HTMLElement | null>, isActive: boolean): void {
  const previousFocusRef = useRef<HTMLElement | null>(null)

  // 有効化時にフォーカスを保存しコンテナ内に移動
  useEffect(() => {
    if (!isActive) return

    previousFocusRef.current = document.activeElement as HTMLElement | null

    const container = containerRef.current
    if (!container) return

    // コンテナ内の最初のフォーカス可能要素にフォーカス
    const firstFocusable = container.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)
    if (firstFocusable) {
      firstFocusable.focus()
    } else {
      // フォーカス可能要素がなければコンテナ自体にフォーカス
      container.setAttribute('tabindex', '-1')
      container.focus()
    }

    return () => {
      // 無効化時に元のフォーカス位置に復帰
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus()
      }
      previousFocusRef.current = null
    }
  }, [isActive, containerRef])

  // Tab / Shift+Tab でフォーカスをコンテナ内で巡回
  useEffect(() => {
    if (!isActive) return

    const container = containerRef.current
    if (!container) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return

      const focusables = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
      if (focusables.length === 0) return

      const first = focusables[0]
      const last = focusables[focusables.length - 1]

      if (e.shiftKey) {
        // Shift+Tab: 先頭にいたら末尾に移動
        if (document.activeElement === first) {
          e.preventDefault()
          last.focus()
        }
      } else {
        // Tab: 末尾にいたら先頭に移動
        if (document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    container.addEventListener('keydown', handleKeyDown)
    return () => container.removeEventListener('keydown', handleKeyDown)
  }, [isActive, containerRef])
}
