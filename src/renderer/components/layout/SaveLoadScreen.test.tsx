import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { SaveLoadScreen } from './SaveLoadScreen'
import { useGameStore } from '@renderer/stores/gameStore'
import { useSearchStore } from '@renderer/stores/searchStore'
import { useUiStore } from '@renderer/stores/uiStore'
import type { SaveSlotMeta, IPCResult, SaveData } from '@common/ipc-types'
import type { PhaseState } from '@common/game-types'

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
  {
    slotId: 1,
    isEmpty: false,
    savedAt: '2026-04-12T09:00:00Z',
    episode: 1,
    phase: 1,
    playTimeSeconds: 60,
  },
  { slotId: 2, isEmpty: true },
  { slotId: 3, isEmpty: true },
]

function mockApi(slots: SaveSlotMeta[] = emptySlots) {
  const api = {
    saveList: vi
      .fn<() => Promise<IPCResult<SaveSlotMeta[]>>>()
      .mockResolvedValue({ success: true, data: slots }),
    saveWrite: vi
      .fn<() => Promise<IPCResult<void>>>()
      .mockResolvedValue({ success: true, data: undefined }),
    saveRead: vi.fn<() => Promise<IPCResult<SaveData>>>().mockResolvedValue({
      success: true,
      data: {
        version: 1,
        game: {
          phase: {
            phase: 2,
            subPhase: null,
            isPlayerControlActive: true,
            currentEpisode: 1,
            playerChoice: null,
          },
        },
        search: {},
        meta: { episodeNumber: 1, savedAt: '2026-04-12T10:00:00Z', playTime: 300 },
      },
    }),
    saveDelete: vi
      .fn<() => Promise<IPCResult<void>>>()
      .mockResolvedValue({ success: true, data: undefined }),
  }
  Object.defineProperty(window, 'api', { value: api, writable: true, configurable: true })
  return api
}

describe('SaveLoadScreen', () => {
  const onClose = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    useGameStore.setState(useGameStore.getInitialState(), true)
    useSearchStore.setState(useSearchStore.getInitialState(), true)
    useUiStore.setState(useUiStore.getInitialState(), true)
  })

  it('isOpen=false のとき非表示', () => {
    mockApi()
    const { container } = render(<SaveLoadScreen isOpen={false} onClose={onClose} />)
    expect(container.firstChild).toBeNull()
  })

  it('isOpen=true でモーダルが表示される', async () => {
    mockApi()
    render(<SaveLoadScreen isOpen={true} onClose={onClose} />)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await waitFor(() => expect(window.api.saveList).toHaveBeenCalled())
  })

  it('セーブモードで手動スロット選択 → IPC呼び出し', async () => {
    const api = mockApi(emptySlots)
    render(<SaveLoadScreen isOpen={true} onClose={onClose} />)

    await waitFor(() => expect(api.saveList).toHaveBeenCalled())

    const saveButtons = screen.getAllByRole('button', { name: 'セーブ' })
    // スロット1（空き）のセーブボタンをクリック（タブ + スロット0は disabled + スロット1-3）
    const slot1SaveBtn = saveButtons.find(
      (btn) => !btn.hasAttribute('disabled') && btn.closest('.save-slot-card'),
    )
    expect(slot1SaveBtn).toBeDefined()
    fireEvent.click(slot1SaveBtn!)

    await waitFor(() => expect(api.saveWrite).toHaveBeenCalled())
    const callArg = api.saveWrite.mock.calls[0] as unknown[]
    expect(callArg[1]).toHaveProperty('version', 1)
    expect(callArg[1]).toHaveProperty('meta')
  })

  it('ロードモードでIPC呼び出し → ストア復元', async () => {
    const api = mockApi(occupiedSlots)
    render(<SaveLoadScreen isOpen={true} onClose={onClose} />)

    await waitFor(() => expect(api.saveList).toHaveBeenCalled())

    // ロードタブに切替
    fireEvent.click(screen.getByRole('tab', { name: 'ロード' }))

    const loadButtons = screen.getAllByRole('button', { name: 'ロード' })
    const enabledLoadBtn = loadButtons.find(
      (btn) => !btn.hasAttribute('disabled') && btn.closest('.save-slot-card'),
    )
    expect(enabledLoadBtn).toBeDefined()
    fireEvent.click(enabledLoadBtn!)

    await waitFor(() => expect(api.saveRead).toHaveBeenCalled())
    // ストアが復元される
    await waitFor(() => {
      const phase = useGameStore.getState().phase
      expect(phase.phase).toBe(2)
    })
  })

  it('セーブ不可フェーズで手動セーブボタンが非活性', async () => {
    const autonomousPhase: PhaseState = {
      phase: 3,
      subPhase: 'autonomous',
      isPlayerControlActive: false,
      currentEpisode: 5,
      playerChoice: 'refuse',
    }
    useGameStore.getState().setPhase(autonomousPhase)

    mockApi(emptySlots)
    render(<SaveLoadScreen isOpen={true} onClose={onClose} />)

    await waitFor(() => expect(window.api.saveList).toHaveBeenCalled())

    const saveButtons = screen.getAllByRole('button', { name: 'セーブ' })
    const slotButtons = saveButtons.filter((btn) => btn.closest('.save-slot-card'))
    for (const btn of slotButtons) {
      expect(btn).toBeDisabled()
    }
  })

  it('空スロットがロードモードでクリック不可', async () => {
    mockApi(occupiedSlots)
    render(<SaveLoadScreen isOpen={true} onClose={onClose} />)

    await waitFor(() => expect(window.api.saveList).toHaveBeenCalled())

    fireEvent.click(screen.getByRole('tab', { name: 'ロード' }))

    const loadButtons = screen.getAllByRole('button', { name: 'ロード' })
    const slotButtons = loadButtons.filter((btn) => btn.closest('.save-slot-card'))
    // スロット2, 3 は空なので disabled
    const disabledButtons = slotButtons.filter((btn) => btn.hasAttribute('disabled'))
    expect(disabledButtons.length).toBeGreaterThanOrEqual(2)
  })

  it('既存データへの上書き時に確認ダイアログが表示される', async () => {
    const api = mockApi(occupiedSlots)
    render(<SaveLoadScreen isOpen={true} onClose={onClose} />)

    await waitFor(() => expect(api.saveList).toHaveBeenCalled())

    // スロット1（データあり）をセーブモードでクリック
    const saveButtons = screen.getAllByRole('button', { name: 'セーブ' })
    const slot1Btn = saveButtons.find(
      (btn) => !btn.hasAttribute('disabled') && btn.closest('.save-slot-card'),
    )
    fireEvent.click(slot1Btn!)

    // 確認ダイアログが出る
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
    expect(screen.getByText('既存のセーブデータを上書きしますか？')).toBeInTheDocument()

    // 上書き確認
    fireEvent.click(screen.getByText('上書きする'))
    await waitFor(() => expect(api.saveWrite).toHaveBeenCalled())
  })
})
