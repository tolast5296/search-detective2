import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { TabBar } from './TabBar'

const tabs = [
  { id: 'bibliography', label: '書誌事項' },
  { id: 'designatedGoods', label: '指定商品・区分' },
  { id: 'prosecutionHistory', label: '経過情報' },
]

describe('TabBar', () => {
  it('全タブが表示される', () => {
    render(<TabBar tabs={tabs} activeTab="bibliography" onTabChange={vi.fn()} />)
    expect(screen.getByText('書誌事項')).toBeInTheDocument()
    expect(screen.getByText('指定商品・区分')).toBeInTheDocument()
    expect(screen.getByText('経過情報')).toBeInTheDocument()
  })

  it('WAI-ARIA role="tablist" / role="tab" に準拠する', () => {
    render(<TabBar tabs={tabs} activeTab="bibliography" onTabChange={vi.fn()} />)
    expect(screen.getByRole('tablist')).toBeInTheDocument()
    expect(screen.getAllByRole('tab')).toHaveLength(3)
  })

  it('アクティブタブに aria-selected="true" が設定される', () => {
    render(<TabBar tabs={tabs} activeTab="designatedGoods" onTabChange={vi.fn()} />)
    const activeTab = screen.getByText('指定商品・区分')
    expect(activeTab).toHaveAttribute('aria-selected', 'true')
  })

  it('タブクリックで onTabChange が呼ばれる', () => {
    const onTabChange = vi.fn()
    render(<TabBar tabs={tabs} activeTab="bibliography" onTabChange={onTabChange} />)
    fireEvent.click(screen.getByText('指定商品・区分'))
    expect(onTabChange).toHaveBeenCalledWith('designatedGoods')
  })

  it('→キーで次のタブに切り替わる', () => {
    const onTabChange = vi.fn()
    render(<TabBar tabs={tabs} activeTab="bibliography" onTabChange={onTabChange} />)
    fireEvent.keyDown(screen.getByText('書誌事項'), { key: 'ArrowRight' })
    expect(onTabChange).toHaveBeenCalledWith('designatedGoods')
  })

  it('←キーで前のタブに切り替わる', () => {
    const onTabChange = vi.fn()
    render(<TabBar tabs={tabs} activeTab="designatedGoods" onTabChange={onTabChange} />)
    fireEvent.keyDown(screen.getByText('指定商品・区分'), { key: 'ArrowLeft' })
    expect(onTabChange).toHaveBeenCalledWith('bibliography')
  })

  it('先頭タブで←キーを押すと最後のタブに循環する', () => {
    const onTabChange = vi.fn()
    render(<TabBar tabs={tabs} activeTab="bibliography" onTabChange={onTabChange} />)
    fireEvent.keyDown(screen.getByText('書誌事項'), { key: 'ArrowLeft' })
    expect(onTabChange).toHaveBeenCalledWith('prosecutionHistory')
  })
})
