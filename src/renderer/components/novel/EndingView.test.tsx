import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { EndingView } from './EndingView'
import { useGameStore, _resetLoadedScenes } from '@renderer/stores/gameStore'
import { setLoadedScenes } from '@renderer/stores/novelSceneCache'
import type { SceneData } from '@common/types/novel'

const endingScene: SceneData = {
  id: 'ep1-ending',
  lines: [
    { speaker: '店主', text: '……あいつに、電話してもいいか' },
    { speaker: 'パテ太郎', text: 'それは私の管轄外ですね' },
    { speaker: 'パテ太郎', text: 'あとはご主人の判断です' },
  ],
}

function setEndingPhase(): void {
  useGameStore.setState({
    phase: {
      phase: 3,
      subPhase: 'ending',
      isPlayerControlActive: false,
      currentEpisode: 1,
      playerChoice: null,
    },
  })
}

describe('EndingView', () => {
  beforeEach(() => {
    _resetLoadedScenes()
    useGameStore.setState(useGameStore.getInitialState(), true)
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('phase.subPhase !== "ending" のとき非表示', () => {
    setLoadedScenes([endingScene])
    const { container } = render(<EndingView />)
    expect(container.firstChild).toBeNull()
  })

  it('phase.subPhase === "ending" 時に表示される', () => {
    setLoadedScenes([endingScene])
    setEndingPhase()

    render(<EndingView />)

    expect(screen.getByText('店主')).toBeInTheDocument()
    expect(screen.getByText('……あいつに、電話してもいいか')).toBeInTheDocument()
  })

  it('クリックでテキスト送りが行われる', () => {
    setLoadedScenes([endingScene])
    setEndingPhase()

    render(<EndingView />)

    // 1行目
    expect(screen.getByText('……あいつに、電話してもいいか')).toBeInTheDocument()

    // クリックで2行目へ
    fireEvent.click(screen.getByRole('button', { name: 'エンディング画面' }))
    expect(screen.getByText('それは私の管轄外ですね')).toBeInTheDocument()

    // クリックで3行目へ
    fireEvent.click(screen.getByRole('button', { name: 'エンディング画面' }))
    expect(screen.getByText('あとはご主人の判断です')).toBeInTheDocument()
  })

  it('Spaceキーでテキスト送りが行われる', () => {
    setLoadedScenes([endingScene])
    setEndingPhase()

    render(<EndingView />)

    const view = screen.getByRole('button', { name: 'エンディング画面' })

    // Spaceで2行目へ
    fireEvent.keyDown(view, { key: ' ' })
    expect(screen.getByText('それは私の管轄外ですね')).toBeInTheDocument()
  })

  it('テキスト完了後に「タイトルへ戻る」ボタンが表示される', () => {
    setLoadedScenes([endingScene])
    setEndingPhase()

    render(<EndingView />)

    const view = screen.getByRole('button', { name: 'エンディング画面' })

    // 全行送り
    fireEvent.click(view) // 2行目
    fireEvent.click(view) // 3行目
    fireEvent.click(view) // テキスト完了

    expect(screen.getByText('エピソードクリア')).toBeInTheDocument()
    expect(screen.getByText('タイトルへ戻る')).toBeInTheDocument()
  })

  it('「タイトルへ戻る」クリックで resetEpisode が呼ばれる', () => {
    setLoadedScenes([endingScene])
    setEndingPhase()

    const resetSpy = vi.fn()
    useGameStore.setState({ resetEpisode: resetSpy })

    render(<EndingView />)

    const view = screen.getByRole('button', { name: 'エンディング画面' })

    // テキスト完了まで送る
    fireEvent.click(view)
    fireEvent.click(view)
    fireEvent.click(view)

    // タイトルへ戻る
    fireEvent.click(screen.getByText('タイトルへ戻る'))

    // フェードアウト後に resetEpisode が呼ばれる
    act(() => {
      vi.advanceTimersByTime(800)
    })

    expect(resetSpy).toHaveBeenCalledWith(1)
  })

  it('エンディングシーンが存在しない場合は非表示', () => {
    setLoadedScenes([]) // シーンなし
    setEndingPhase()

    const { container } = render(<EndingView />)
    expect(container.firstChild).toBeNull()
  })
})
