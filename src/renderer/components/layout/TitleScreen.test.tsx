import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { TitleScreen } from './TitleScreen'
import type { SaveSlotMeta, IPCResult } from '@common/ipc-types'

const emptySlots: SaveSlotMeta[] = [
  { slotId: 0, isEmpty: true },
  { slotId: 1, isEmpty: true },
  { slotId: 2, isEmpty: true },
  { slotId: 3, isEmpty: true },
]

const occupiedSlots: SaveSlotMeta[] = [
  {
    slotId: 0,
    isEmpty: false,
    savedAt: '2026-04-12T10:00:00Z',
    episode: 1,
    phase: 2,
    playTimeSeconds: 300,
  },
  { slotId: 1, isEmpty: true },
  { slotId: 2, isEmpty: true },
  { slotId: 3, isEmpty: true },
]

function mockApi(slots: SaveSlotMeta[] = emptySlots) {
  const api = {
    saveList: vi
      .fn<() => Promise<IPCResult<SaveSlotMeta[]>>>()
      .mockResolvedValue({ success: true, data: slots }),
    saveWrite: vi.fn(),
    saveRead: vi.fn(),
    saveDelete: vi.fn(),
    episodeLoad: vi.fn(),
    episodeProgress: vi.fn(),
    getVersion: vi.fn().mockResolvedValue({ success: true, data: '1.0.0' }),
    quit: vi.fn(),
    onSaveLoaded: vi.fn(),
    removeAllListeners: vi.fn(),
  }
  Object.defineProperty(window, 'api', { value: api, writable: true, configurable: true })
  return api
}

describe('TitleScreen', () => {
  const onNewGame = vi.fn()
  const onContinue = vi.fn()
  const onSettings = vi.fn()
  const onQuit = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  function renderTitle(slots: SaveSlotMeta[] = emptySlots) {
    mockApi(slots)
    return render(
      <TitleScreen
        onNewGame={onNewGame}
        onContinue={onContinue}
        onSettings={onSettings}
        onQuit={onQuit}
      />,
    )
  }

  it('ゲームタイトルが表示される', () => {
    renderTitle()
    expect(screen.getByText('検索探偵パテ太郎')).toBeInTheDocument()
  })

  it('全メニュー項目が表示される', () => {
    renderTitle()
    expect(screen.getByText('はじめから')).toBeInTheDocument()
    expect(screen.getByText('つづきから')).toBeInTheDocument()
    expect(screen.getByText('設定')).toBeInTheDocument()
    expect(screen.getByText('終了')).toBeInTheDocument()
  })

  it('「はじめから」クリックで onNewGame が呼ばれる', () => {
    renderTitle()
    fireEvent.click(screen.getByText('はじめから'))
    expect(onNewGame).toHaveBeenCalledTimes(1)
  })

  it('「設定」クリックで onSettings が呼ばれる', () => {
    renderTitle()
    fireEvent.click(screen.getByText('設定'))
    expect(onSettings).toHaveBeenCalledTimes(1)
  })

  it('「終了」クリックで onQuit が呼ばれる', () => {
    renderTitle()
    fireEvent.click(screen.getByText('終了'))
    expect(onQuit).toHaveBeenCalledTimes(1)
  })

  it('セーブデータ0件時に「つづきから」が非活性', async () => {
    renderTitle(emptySlots)
    await waitFor(() => expect(window.api.saveList).toHaveBeenCalled())
    const continueBtn = screen.getByText('つづきから')
    expect(continueBtn).toBeDisabled()
  })

  it('セーブデータ1件以上の場合「つづきから」が活性', async () => {
    renderTitle(occupiedSlots)
    await waitFor(() => {
      const continueBtn = screen.getByText('つづきから')
      expect(continueBtn).not.toBeDisabled()
    })
  })

  it('「つづきから」活性時にクリックで onContinue が呼ばれる', async () => {
    renderTitle(occupiedSlots)
    await waitFor(() => {
      expect(screen.getByText('つづきから')).not.toBeDisabled()
    })
    fireEvent.click(screen.getByText('つづきから'))
    expect(onContinue).toHaveBeenCalledTimes(1)
  })

  it('↑↓キーでメニューフォーカスが移動する', () => {
    renderTitle()
    const container = screen.getByText('検索探偵パテ太郎').closest('.title-screen')!
    // 初期フォーカスは「はじめから」(index 0)
    fireEvent.keyDown(container, { key: 'ArrowDown' })
    // index 1 にフォーカス移動
    const continueBtn = screen.getByText('つづきから')
    expect(continueBtn.dataset.active).toBe('true')
  })

  it('Enterキーでフォーカス中のメニュー項目のアクションが呼ばれる', () => {
    renderTitle()
    const container = screen.getByText('検索探偵パテ太郎').closest('.title-screen')!
    // 初期フォーカスは「はじめから」(index 0)
    fireEvent.keyDown(container, { key: 'Enter' })
    expect(onNewGame).toHaveBeenCalledTimes(1)
  })
})
