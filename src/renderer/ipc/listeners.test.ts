import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { useGameStore } from '@renderer/stores/gameStore'
import { useSearchStore } from '@renderer/stores/searchStore'
import { setupIPCListeners, cleanupIPCListeners } from './listeners'
import type { SaveData } from '@common/ipc-types'

let savedCallback: ((data: SaveData) => void) | null = null

const mockApi = {
  onSaveLoaded: vi.fn((cb: (data: SaveData) => void) => {
    savedCallback = cb
  }),
  removeAllListeners: vi.fn(),
}

beforeEach(() => {
  savedCallback = null
  mockApi.onSaveLoaded.mockClear()
  mockApi.removeAllListeners.mockClear()
  vi.stubGlobal('window', { api: mockApi })
  useGameStore.setState(useGameStore.getInitialState(), true)
  useSearchStore.setState(useSearchStore.getInitialState(), true)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('setupIPCListeners', () => {
  it('onSaveLoaded リスナーを登録する', () => {
    setupIPCListeners()
    expect(mockApi.onSaveLoaded).toHaveBeenCalledOnce()
    expect(mockApi.onSaveLoaded).toHaveBeenCalledWith(expect.any(Function))
  })

  it('クリーンアップ関数を返す', () => {
    const cleanup = setupIPCListeners()
    expect(typeof cleanup).toBe('function')
  })

  it('onSaveLoaded コールバックで gameStore と searchStore を復元する', () => {
    setupIPCListeners()

    const saveData: SaveData = {
      version: 1,
      game: {
        phase: {
          phase: 2,
          subPhase: null,
          isPlayerControlActive: true,
          currentEpisode: 3,
          playerChoice: null,
        },
      },
      search: {
        searchForm: {
          recordType: 'patent',
          applicant: 'テスト',
          keyword: '',
          classificationCode: '',
          dateRange: { from: null, to: null },
          status: 'all',
        },
      },
      meta: { episodeNumber: 3, savedAt: '2026-04-12T00:00:00Z', playTime: 1200 },
    }

    savedCallback!(saveData)

    const gameState = useGameStore.getState()
    expect(gameState.phase).toEqual(saveData.game.phase)

    const searchState = useSearchStore.getState()
    expect(searchState.searchForm).toEqual(saveData.search.searchForm)
  })
})

describe('cleanupIPCListeners', () => {
  it('removeAllListeners を呼び出す', () => {
    cleanupIPCListeners()
    expect(mockApi.removeAllListeners).toHaveBeenCalledOnce()
  })

  it('setupIPCListeners の返り値を呼ぶと removeAllListeners が実行される', () => {
    const cleanup = setupIPCListeners()
    cleanup()
    expect(mockApi.removeAllListeners).toHaveBeenCalledOnce()
  })
})
