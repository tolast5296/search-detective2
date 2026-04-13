import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { DialogueBox } from './DialogueBox'

describe('DialogueBox', () => {
  it('発言者名とテキストが正しく表示される', () => {
    render(<DialogueBox speaker="パテ太郎" text="やあ、こんにちは！" onAdvance={vi.fn()} />)

    expect(screen.getByText('パテ太郎')).toBeInTheDocument()
    expect(screen.getByText('やあ、こんにちは！')).toBeInTheDocument()
  })

  it('感情タグが表示される', () => {
    render(<DialogueBox speaker="パテ太郎" text="テスト" emotion="smile" onAdvance={vi.fn()} />)

    expect(screen.getByText('smile')).toBeInTheDocument()
  })

  it('クリックでonAdvanceが呼ばれる', () => {
    const onAdvance = vi.fn()
    render(<DialogueBox speaker="パテ太郎" text="テスト" onAdvance={onAdvance} />)

    fireEvent.click(screen.getByRole('button'))
    expect(onAdvance).toHaveBeenCalledOnce()
  })

  it('SpaceキーでonAdvanceが呼ばれる', () => {
    const onAdvance = vi.fn()
    render(<DialogueBox speaker="パテ太郎" text="テスト" onAdvance={onAdvance} />)

    fireEvent.keyDown(screen.getByRole('button'), { key: ' ' })
    expect(onAdvance).toHaveBeenCalledOnce()
  })

  it('Enterキーでonadvanceが呼ばれる', () => {
    const onAdvance = vi.fn()
    render(<DialogueBox speaker="パテ太郎" text="テスト" onAdvance={onAdvance} />)

    fireEvent.keyDown(screen.getByRole('button'), { key: 'Enter' })
    expect(onAdvance).toHaveBeenCalledOnce()
  })

  it('aria-live="polite" でスクリーンリーダー対応', () => {
    render(<DialogueBox speaker="パテ太郎" text="テスト" onAdvance={vi.fn()} />)

    expect(screen.getByRole('button')).toHaveAttribute('aria-live', 'polite')
  })

  it('発言者名が空文字の場合、発言者バッジが非表示', () => {
    render(<DialogueBox speaker="" text="ナレーションテキスト" onAdvance={vi.fn()} />)

    expect(screen.queryByText('dialogue-box__speaker-badge')).not.toBeInTheDocument()
    expect(screen.getByText('ナレーションテキスト')).toBeInTheDocument()
  })
})
