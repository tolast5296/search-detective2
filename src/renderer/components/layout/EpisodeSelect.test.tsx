import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { EpisodeSelect } from './EpisodeSelect'

describe('EpisodeSelect', () => {
  const onSelectEpisode = vi.fn()
  const onBack = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  function renderSelect(unlocked = new Set([1])) {
    return render(
      <EpisodeSelect
        unlockedEpisodes={unlocked}
        onSelectEpisode={onSelectEpisode}
        onBack={onBack}
      />,
    )
  }

  it('エピソード一覧が表示される', () => {
    renderSelect()
    expect(screen.getByText('第1話')).toBeInTheDocument()
    expect(screen.getByText('第2話')).toBeInTheDocument()
    expect(screen.getByText('第3話')).toBeInTheDocument()
    expect(screen.getByText('第4話')).toBeInTheDocument()
    expect(screen.getByText('第5話')).toBeInTheDocument()
  })

  it('解放済みエピソードのタイトルが表示される', () => {
    renderSelect(new Set([1]))
    expect(screen.getByText('看板娘の名前')).toBeInTheDocument()
  })

  it('ロック済みエピソードは「???」と表示される', () => {
    renderSelect(new Set([1]))
    const lockedLabels = screen.getAllByText('???')
    expect(lockedLabels).toHaveLength(4)
  })

  it('ロック済みエピソードがクリック不可', () => {
    renderSelect(new Set([1]))
    const ep2Card = screen.getByText('第2話').closest('button')!
    expect(ep2Card).toBeDisabled()
    fireEvent.click(ep2Card)
    expect(onSelectEpisode).not.toHaveBeenCalled()
  })

  it('解放済みエピソードクリックで onSelectEpisode が呼ばれる', () => {
    renderSelect(new Set([1]))
    const ep1Card = screen.getByText('看板娘の名前').closest('button')!
    fireEvent.click(ep1Card)
    expect(onSelectEpisode).toHaveBeenCalledWith(1)
  })

  it('「← 戻る」ボタンで onBack が呼ばれる', () => {
    renderSelect()
    fireEvent.click(screen.getByText('← 戻る'))
    expect(onBack).toHaveBeenCalledTimes(1)
  })

  it('Escapeキーで onBack が呼ばれる', () => {
    renderSelect()
    const container = screen.getByText('エピソード選択').closest('.episode-select')!
    fireEvent.keyDown(container, { key: 'Escape' })
    expect(onBack).toHaveBeenCalledTimes(1)
  })

  it('↑↓キーでカードフォーカスが移動する', () => {
    renderSelect(new Set([1, 2]))
    const container = screen.getByText('エピソード選択').closest('.episode-select')!
    fireEvent.keyDown(container, { key: 'ArrowDown' })
    // index 1 にフォーカス移動
    const ep2Card = screen.getByText('第2話').closest('button')!
    expect(document.activeElement === ep2Card || ep2Card.tabIndex === 0).toBe(true)
  })

  it('Enterキーで解放済みエピソードを選択できる', () => {
    renderSelect(new Set([1]))
    const container = screen.getByText('エピソード選択').closest('.episode-select')!
    // 初期フォーカスは index 0（第1話）
    fireEvent.keyDown(container, { key: 'Enter' })
    expect(onSelectEpisode).toHaveBeenCalledWith(1)
  })

  it('複数エピソード解放時に全て選択可能', () => {
    renderSelect(new Set([1, 2, 3]))
    expect(screen.getByText('看板娘の名前')).toBeInTheDocument()
    expect(screen.getByText('二番煎じの味')).toBeInTheDocument()
    expect(screen.getByText('聞きたかった答え')).toBeInTheDocument()
    // 第4話・5話はロック
    const lockedLabels = screen.getAllByText('???')
    expect(lockedLabels).toHaveLength(2)
  })
})
