import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ChoiceOverlay } from './ChoiceOverlay'
import type { Choice } from '@common/types/novel'

const sampleChoices: Choice[] = [
  { id: 'c1', label: '調べる', nextSceneId: 'scene-2' },
  { id: 'c2', label: '立ち去る', nextSceneId: 'scene-3' },
]

const specialChoices: Choice[] = [
  { id: 'c1', label: '着替える', nextSceneId: 'scene-special', isSpecial: true },
  { id: 'c2', label: '着替えない', nextSceneId: 'scene-normal' },
]

describe('ChoiceOverlay', () => {
  it('選択肢がボタンとして表示される', () => {
    render(<ChoiceOverlay choices={sampleChoices} onSelect={vi.fn()} />)

    expect(screen.getByText('調べる')).toBeInTheDocument()
    expect(screen.getByText('立ち去る')).toBeInTheDocument()
  })

  it('選択肢クリックでonSelectが正しいIDで呼ばれる', () => {
    const onSelect = vi.fn()
    render(<ChoiceOverlay choices={sampleChoices} onSelect={onSelect} />)

    fireEvent.click(screen.getByText('立ち去る'))
    expect(onSelect).toHaveBeenCalledWith('c2')
  })

  it('キーボード↓で次の選択肢にフォーカスが移動する', () => {
    render(<ChoiceOverlay choices={sampleChoices} onSelect={vi.fn()} />)

    const listbox = screen.getByRole('listbox')
    fireEvent.keyDown(listbox, { key: 'ArrowDown' })

    const options = screen.getAllByRole('option')
    expect(options[1]).toHaveAttribute('aria-selected', 'true')
  })

  it('キーボード↑で前の選択肢にフォーカスが移動する', () => {
    render(<ChoiceOverlay choices={sampleChoices} onSelect={vi.fn()} />)

    const listbox = screen.getByRole('listbox')
    // 先頭から↑で末尾へラップ
    fireEvent.keyDown(listbox, { key: 'ArrowUp' })

    const options = screen.getAllByRole('option')
    expect(options[1]).toHaveAttribute('aria-selected', 'true')
  })

  it('Enterキーでフォーカス中の選択肢が選択される', () => {
    const onSelect = vi.fn()
    render(<ChoiceOverlay choices={sampleChoices} onSelect={onSelect} />)

    const listbox = screen.getByRole('listbox')
    fireEvent.keyDown(listbox, { key: 'ArrowDown' })
    fireEvent.keyDown(listbox, { key: 'Enter' })

    expect(onSelect).toHaveBeenCalledWith('c2')
  })

  it('isSpecialの選択肢に強調スタイルが適用される', () => {
    render(<ChoiceOverlay choices={specialChoices} onSelect={vi.fn()} />)

    const specialBtn = screen.getByText('着替える')
    expect(specialBtn.className).toContain('choice-overlay__item--special')

    const normalBtn = screen.getByText('着替えない')
    expect(normalBtn.className).not.toContain('choice-overlay__item--special')
  })
})
