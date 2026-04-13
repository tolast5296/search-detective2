import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { EpisodeUnlockProgress } from '@common/game-types'

vi.mock('electron', () => ({
  app: {
    getPath: vi.fn(() => '/mock/userData'),
  },
}))

const mockReadFile = vi.fn<(path: string, encoding: string) => Promise<string>>()
const mockWriteFile = vi.fn<(path: string, data: string, encoding: string) => Promise<void>>()

vi.mock('node:fs/promises', () => ({
  readFile: (...args: [string, string]) => mockReadFile(...args),
  writeFile: (...args: [string, string, string]) => mockWriteFile(...args),
}))

import { handleEpisodeProgressRead, handleEpisodeProgressWrite } from './episodeProgress'

beforeEach(() => {
  vi.clearAllMocks()
})

describe('handleEpisodeProgressRead', () => {
  it('ファイルが存在する場合、保存された進捗を返す', async () => {
    const saved: EpisodeUnlockProgress = {
      unlockedEpisodes: [1, 2],
      completedEpisodes: [1],
    }
    mockReadFile.mockResolvedValueOnce(JSON.stringify(saved))

    const result = await handleEpisodeProgressRead()

    expect(mockReadFile).toHaveBeenCalledWith('/mock/userData/episode-progress.json', 'utf-8')
    expect(result).toEqual(saved)
  })

  it('ファイルが存在しない場合、デフォルト値を返す', async () => {
    const enoent = new Error('ENOENT') as NodeJS.ErrnoException
    enoent.code = 'ENOENT'
    mockReadFile.mockRejectedValueOnce(enoent)

    const result = await handleEpisodeProgressRead()

    expect(result).toEqual({
      unlockedEpisodes: [1],
      completedEpisodes: [],
    })
  })

  it('ファイルが壊れている場合、デフォルト値を返す', async () => {
    mockReadFile.mockResolvedValueOnce('invalid json{{{')

    const result = await handleEpisodeProgressRead()

    expect(result).toEqual({
      unlockedEpisodes: [1],
      completedEpisodes: [],
    })
  })
})

describe('handleEpisodeProgressWrite', () => {
  it('進捗をJSONファイルに書き込む', async () => {
    mockWriteFile.mockResolvedValueOnce(undefined)

    const progress: EpisodeUnlockProgress = {
      unlockedEpisodes: [1, 2, 3],
      completedEpisodes: [1, 2],
      bestRanks: { 1: 'S', 2: 'A' },
    }

    await handleEpisodeProgressWrite(progress)

    expect(mockWriteFile).toHaveBeenCalledWith(
      '/mock/userData/episode-progress.json',
      JSON.stringify(progress, null, 2),
      'utf-8',
    )
  })

  it('書き込み失敗時にPROGRESS_WRITE_FAILEDエラーを投げる', async () => {
    mockWriteFile.mockRejectedValueOnce(new Error('disk full'))

    try {
      await handleEpisodeProgressWrite({
        unlockedEpisodes: [1],
        completedEpisodes: [],
      })
      expect.fail('例外が発生するはず')
    } catch (err) {
      expect((err as Error & { code: string }).code).toBe('PROGRESS_WRITE_FAILED')
      expect((err as Error).message).toContain('disk full')
    }
  })
})
