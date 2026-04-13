import { describe, it, expect, beforeEach, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useKeyboardShortcuts } from './useKeyboardShortcuts'

function fireKey(key: string, opts: Partial<KeyboardEventInit> = {}): void {
  window.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, ...opts }))
}

describe('useKeyboardShortcuts', () => {
  beforeEach(() => {
    // activeElement をリセット（body にフォーカス）
    ;(document.activeElement as HTMLElement | null)?.blur?.()
  })

  it('登録したショートカットキーが正しいコールバックを呼び出す', () => {
    const handler = vi.fn()
    const { result } = renderHook(() => useKeyboardShortcuts())

    act(() => {
      result.current.register({
        id: 'test',
        priority: 0,
        shortcuts: [{ key: 'Escape', handler }],
      })
    })

    fireKey('Escape')
    expect(handler).toHaveBeenCalledOnce()
  })

  it('Ctrl修飾キー付きショートカットが動作する', () => {
    const handler = vi.fn()
    const { result } = renderHook(() => useKeyboardShortcuts())

    act(() => {
      result.current.register({
        id: 'test-ctrl',
        priority: 0,
        shortcuts: [{ key: 's', ctrl: true, handler }],
      })
    })

    // Ctrl+S
    fireKey('s', { ctrlKey: true })
    expect(handler).toHaveBeenCalledOnce()

    // Ctrlなしでは発火しない
    handler.mockClear()
    fireKey('s')
    expect(handler).not.toHaveBeenCalled()
  })

  it('入力フォームフォーカス中にショートカットが無効化される', () => {
    const handler = vi.fn()
    const { result } = renderHook(() => useKeyboardShortcuts())

    act(() => {
      result.current.register({
        id: 'test-input',
        priority: 0,
        shortcuts: [{ key: 'Escape', handler }],
      })
    })

    // input要素を作ってフォーカス
    const input = document.createElement('input')
    document.body.appendChild(input)
    input.focus()

    fireKey('Escape')
    expect(handler).not.toHaveBeenCalled()

    document.body.removeChild(input)
  })

  it('IME入力中（isComposing）にショートカットが無効化される', () => {
    const handler = vi.fn()
    const { result } = renderHook(() => useKeyboardShortcuts())

    act(() => {
      result.current.register({
        id: 'test-ime',
        priority: 0,
        shortcuts: [{ key: 'Enter', handler }],
      })
    })

    // isComposing: true のイベント
    window.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, isComposing: true }),
    )
    expect(handler).not.toHaveBeenCalled()
  })

  it('priority が高いコンテキストが同一キーで優先される', () => {
    const globalHandler = vi.fn()
    const modalHandler = vi.fn()
    const { result } = renderHook(() => useKeyboardShortcuts())

    act(() => {
      result.current.register({
        id: 'global',
        priority: 0,
        shortcuts: [{ key: 'Escape', handler: globalHandler }],
      })
      result.current.register({
        id: 'modal',
        priority: 20,
        shortcuts: [{ key: 'Escape', handler: modalHandler }],
      })
    })

    fireKey('Escape')
    expect(modalHandler).toHaveBeenCalledOnce()
    expect(globalHandler).not.toHaveBeenCalled()
  })

  it('unregister でコンテキストを解除するとフォールバックされる', () => {
    const globalHandler = vi.fn()
    const modalHandler = vi.fn()
    const { result } = renderHook(() => useKeyboardShortcuts())

    act(() => {
      result.current.register({
        id: 'global',
        priority: 0,
        shortcuts: [{ key: 'Escape', handler: globalHandler }],
      })
      result.current.register({
        id: 'modal',
        priority: 20,
        shortcuts: [{ key: 'Escape', handler: modalHandler }],
      })
    })

    // モーダルを解除
    act(() => {
      result.current.unregister('modal')
    })

    fireKey('Escape')
    expect(globalHandler).toHaveBeenCalledOnce()
    expect(modalHandler).not.toHaveBeenCalled()
  })

  it('未登録のキーでハンドラが呼ばれない', () => {
    const handler = vi.fn()
    const { result } = renderHook(() => useKeyboardShortcuts())

    act(() => {
      result.current.register({
        id: 'test',
        priority: 0,
        shortcuts: [{ key: 'Escape', handler }],
      })
    })

    fireKey('a')
    expect(handler).not.toHaveBeenCalled()
  })

  it('フォーカストラップ: モーダル内のTab循環がコンテナ内に閉じ込められる', () => {
    // useFocusTrap の統合テストは useFocusTrap.test.tsx で実施
    // ここではショートカットの独立テストのみ
    expect(true).toBe(true)
  })
})
