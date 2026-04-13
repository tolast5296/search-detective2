import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { Toast } from './Toast'
import { useUiStore } from '@renderer/stores/uiStore'

describe('Toast', () => {
  beforeEach(() => {
    useUiStore.setState(useUiStore.getInitialState(), true)
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('toast.isVisible === false の場合は何も表示しない', () => {
    const { container } = render(<Toast />)
    expect(container.querySelector('.toast')).toBeNull()
  })

  it('showToast でトーストが表示される', () => {
    render(<Toast />)

    act(() => {
      useUiStore.getState().showToast('テストメッセージ')
    })

    act(() => {
      vi.advanceTimersByTime(240)
    })

    expect(screen.getByText('テストメッセージ')).toBeInTheDocument()
  })

  it('指定時間（デフォルト2000ms）後にトーストが自動的に非表示になる', () => {
    render(<Toast />)

    act(() => {
      useUiStore.getState().showToast('自動非表示テスト')
    })

    act(() => {
      vi.advanceTimersByTime(240)
    })

    expect(screen.getByText('自動非表示テスト')).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(2000)
    })

    // exit animation
    act(() => {
      vi.advanceTimersByTime(240)
    })

    expect(screen.queryByText('自動非表示テスト')).not.toBeInTheDocument()
  })

  it('aria-live="polite" 属性が設定されている', () => {
    render(<Toast />)

    act(() => {
      useUiStore.getState().showToast('a11yテスト')
    })

    act(() => {
      vi.advanceTimersByTime(240)
    })

    const toastEl = screen.getByRole('status')
    expect(toastEl).toHaveAttribute('aria-live', 'polite')
  })

  it('カスタム duration を指定できる', () => {
    render(<Toast />)

    act(() => {
      useUiStore.getState().showToast('カスタム時間', 5000)
    })

    act(() => {
      vi.advanceTimersByTime(240)
    })

    expect(screen.getByText('カスタム時間')).toBeInTheDocument()

    // 2000ms ではまだ表示されている
    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(screen.getByText('カスタム時間')).toBeInTheDocument()

    // 5000ms で非表示
    act(() => {
      vi.advanceTimersByTime(3000)
    })

    act(() => {
      vi.advanceTimersByTime(240)
    })

    expect(screen.queryByText('カスタム時間')).not.toBeInTheDocument()
  })
})
