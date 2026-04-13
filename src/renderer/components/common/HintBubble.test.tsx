import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { render, screen, act, fireEvent } from '@testing-library/react'
import { HintBubble } from './HintBubble'
import { useUiStore } from '@renderer/stores/uiStore'

describe('HintBubble', () => {
  beforeEach(() => {
    useUiStore.setState(useUiStore.getInitialState(), true)
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('hint.isVisible === false の場合は何も表示しない', () => {
    const { container } = render(<HintBubble />)
    expect(container.querySelector('.hint-bubble')).toBeNull()
  })

  it('hint.isVisible === true の場合にヒントテキストを表示する', () => {
    useUiStore.setState({
      hint: { isVisible: true, text: 'テストヒント表示', type: 'idle' },
    })

    render(<HintBubble />)

    expect(screen.getByText('テストヒント表示')).toBeInTheDocument()
  })

  it('aria-live="polite" が設定されている', () => {
    useUiStore.setState({
      hint: { isVisible: true, text: 'テスト', type: 'idle' },
    })

    render(<HintBubble />)

    const bubble = screen.getByRole('status')
    expect(bubble).toHaveAttribute('aria-live', 'polite')
  })

  it('idle タイプで hint-bubble--idle クラスが付与される', () => {
    useUiStore.setState({
      hint: { isVisible: true, text: 'テスト', type: 'idle' },
    })

    const { container } = render(<HintBubble />)

    expect(container.querySelector('.hint-bubble--idle')).not.toBeNull()
  })

  it('wrongAnswer タイプで hint-bubble--concrete クラスが付与される', () => {
    useUiStore.setState({
      hint: { isVisible: true, text: 'テスト', type: 'wrongAnswer' },
    })

    const { container } = render(<HintBubble />)

    expect(container.querySelector('.hint-bubble--concrete')).not.toBeNull()
  })

  it('5秒後に自動で非表示になる', () => {
    useUiStore.setState({
      hint: { isVisible: true, text: 'テスト', type: 'idle' },
    })

    render(<HintBubble />)

    expect(screen.getByText('テスト')).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(5000)
    })

    const { hint } = useUiStore.getState()
    expect(hint.isVisible).toBe(false)
  })

  it('閉じるボタンクリックで非表示になる', () => {
    useUiStore.setState({
      hint: { isVisible: true, text: 'テスト', type: 'idle' },
    })

    render(<HintBubble />)

    const dismissButton = screen.getByLabelText('ヒントを閉じる')
    fireEvent.click(dismissButton)

    const { hint } = useUiStore.getState()
    expect(hint.isVisible).toBe(false)
  })
})
