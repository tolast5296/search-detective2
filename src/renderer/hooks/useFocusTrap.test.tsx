import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { useRef, useState } from 'react'
import { useFocusTrap } from './useFocusTrap'

/** テスト用モーダルコンポーネント */
function TestModal({ isOpen }: { isOpen: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useFocusTrap(ref, isOpen)

  if (!isOpen) return null

  return (
    <div ref={ref} data-testid="modal">
      <button data-testid="first-btn">最初</button>
      <button data-testid="second-btn">中間</button>
      <button data-testid="last-btn">最後</button>
    </div>
  )
}

/** 開閉切替テスト用コンポーネント */
function TestToggle() {
  const [open, setOpen] = useState(false)
  return (
    <div>
      <button data-testid="trigger" onClick={() => setOpen(!open)}>
        開く
      </button>
      <TestModal isOpen={open} />
    </div>
  )
}

describe('useFocusTrap', () => {
  beforeEach(() => {
    ;(document.activeElement as HTMLElement | null)?.blur?.()
  })

  it('有効化時にコンテナ内の最初のフォーカス可能要素にフォーカスが移動する', () => {
    render(<TestModal isOpen={true} />)

    expect(document.activeElement).toBe(screen.getByTestId('first-btn'))
  })

  it('非表示時はフォーカスが移動しない', () => {
    render(<TestModal isOpen={false} />)

    expect(screen.queryByTestId('modal')).toBeNull()
  })

  it('Tab キーでフォーカスが末尾→先頭に循環する', () => {
    render(<TestModal isOpen={true} />)

    const lastBtn = screen.getByTestId('last-btn')
    lastBtn.focus()
    expect(document.activeElement).toBe(lastBtn)

    // 末尾で Tab → 先頭に戻る
    fireEvent.keyDown(screen.getByTestId('modal'), { key: 'Tab' })
    expect(document.activeElement).toBe(screen.getByTestId('first-btn'))
  })

  it('Shift+Tab キーでフォーカスが先頭→末尾に循環する', () => {
    render(<TestModal isOpen={true} />)

    const firstBtn = screen.getByTestId('first-btn')
    expect(document.activeElement).toBe(firstBtn)

    // 先頭で Shift+Tab → 末尾に移動
    fireEvent.keyDown(screen.getByTestId('modal'), { key: 'Tab', shiftKey: true })
    expect(document.activeElement).toBe(screen.getByTestId('last-btn'))
  })

  it('無効化時にフォーカスが元の位置に復帰する', () => {
    render(<TestToggle />)

    const trigger = screen.getByTestId('trigger')
    trigger.focus()
    expect(document.activeElement).toBe(trigger)

    // モーダルを開く
    fireEvent.click(trigger)
    expect(document.activeElement).toBe(screen.getByTestId('first-btn'))

    // モーダルを閉じる
    fireEvent.click(screen.getByTestId('trigger'))
    expect(document.activeElement).toBe(trigger)
  })
})
