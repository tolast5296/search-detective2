import { useEffect, useRef, useCallback } from 'react'

/**
 * ショートカット定義
 *
 * key: KeyboardEvent.key の値（例: 's', 'Escape', 'F5'）
 * ctrl: Ctrl（macOS: Cmd）が必要か
 * handler: イベント発火時に呼ぶコールバック
 */
export interface ShortcutDefinition {
  key: string
  ctrl?: boolean
  handler: () => void
}

/**
 * ショートカットコンテキスト
 *
 * 同一キーの競合時は priority が大きいコンテキストが優先される。
 * 推奨値: global=0, screen=10, modal=20
 */
export interface ShortcutContext {
  id: string
  priority: number
  shortcuts: ShortcutDefinition[]
}

/** 入力フォーム要素のタグ名 */
const INPUT_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT'])

/** 入力フォームにフォーカス中か判定 */
function isInputFocused(): boolean {
  const el = document.activeElement
  if (!el) return false
  if (INPUT_TAGS.has(el.tagName)) return true
  if ((el as HTMLElement).isContentEditable) return true
  return false
}

/**
 * ショートカットキーのキーを正規化して比較用文字列を生成
 */
function buildKeyId(key: string, ctrl: boolean): string {
  return ctrl ? `ctrl+${key.toLowerCase()}` : key.toLowerCase()
}

/**
 * 登録済みコンテキストからキーに対応するハンドラを解決する。
 * priority が最も大きいコンテキスト内のハンドラが優先される。
 */
function resolveHandler(
  contexts: Map<string, ShortcutContext>,
  keyId: string,
): (() => void) | null {
  let bestPriority = -Infinity
  let bestHandler: (() => void) | null = null

  for (const ctx of contexts.values()) {
    if (ctx.priority < bestPriority) continue
    for (const sc of ctx.shortcuts) {
      if (buildKeyId(sc.key, sc.ctrl ?? false) === keyId) {
        bestPriority = ctx.priority
        bestHandler = sc.handler
      }
    }
  }

  return bestHandler
}

/**
 * グローバルキーボードショートカット管理フック
 *
 * 各画面コンポーネントが register/unregister でコンテキストを登録し、
 * 同一キーの競合は priority 値で解決する。
 *
 * - 入力フォームフォーカス中はショートカット無効化
 * - IME入力中（isComposing）はショートカット無効化
 */
export function useKeyboardShortcuts() {
  const contextsRef = useRef(new Map<string, ShortcutContext>())

  const register = useCallback((ctx: ShortcutContext) => {
    contextsRef.current.set(ctx.id, ctx)
  }, [])

  const unregister = useCallback((id: string) => {
    contextsRef.current.delete(id)
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // IME入力中は無効化
      if (e.isComposing) return

      // 入力フォームフォーカス中は無効化
      if (isInputFocused()) return

      const ctrl = e.ctrlKey || e.metaKey
      const keyId = buildKeyId(e.key, ctrl)

      const handler = resolveHandler(contextsRef.current, keyId)
      if (handler) {
        e.preventDefault()
        handler()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return { register, unregister }
}
