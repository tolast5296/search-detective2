import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { SaveData } from '@common/ipc-types'

// electron の app モック
vi.mock('electron', () => ({
  app: {
    getPath: vi.fn(() => '/mock/userData'),
  },
}))

// node:fs/promises のモック
vi.mock('node:fs/promises', () => ({
  mkdir: vi.fn(async () => undefined),
  writeFile: vi.fn(async () => undefined),
  readFile: vi.fn(async () => '{}'),
  readdir: vi.fn(async () => []),
  unlink: vi.fn(async () => undefined),
  stat: vi.fn(async () => ({ mtime: new Date('2026-04-12T00:00:00Z') })),
}))

import * as fs from 'node:fs/promises'
import { handleSaveWrite, handleSaveRead, handleSaveList, handleSaveDelete } from './save'

const mockSaveData: SaveData = {
  version: 1,
  game: { phase: 1 },
  search: {},
  meta: {
    episodeNumber: 1,
    savedAt: '2026-04-12T00:00:00Z',
    playTime: 120,
  },
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('handleSaveWrite', () => {
  it('セーブディレクトリを作成してファイルに書き込む', async () => {
    await handleSaveWrite({ slotId: 1, data: mockSaveData })

    expect(fs.mkdir).toHaveBeenCalledWith('/mock/userData/saves', { recursive: true })
    expect(fs.writeFile).toHaveBeenCalledWith(
      '/mock/userData/saves/slot1.json',
      JSON.stringify(mockSaveData, null, 2),
      'utf-8',
    )
  })

  it('オートセーブスロット（ID: 0）に書き込める', async () => {
    await handleSaveWrite({ slotId: 0, data: mockSaveData })

    expect(fs.writeFile).toHaveBeenCalledWith(
      '/mock/userData/saves/auto.json',
      expect.any(String),
      'utf-8',
    )
  })

  it('無効なスロットIDで INVALID_REQUEST エラーを投げる', async () => {
    await expect(handleSaveWrite({ slotId: 99, data: mockSaveData })).rejects.toThrow(
      'Invalid slot ID: 99',
    )
    try {
      await handleSaveWrite({ slotId: 99, data: mockSaveData })
    } catch (err) {
      expect((err as Error & { code: string }).code).toBe('INVALID_REQUEST')
    }
  })

  it('書き込み失敗時に SAVE_WRITE_FAILED エラーを投げる', async () => {
    vi.mocked(fs.writeFile).mockRejectedValueOnce(new Error('disk full'))

    try {
      await handleSaveWrite({ slotId: 1, data: mockSaveData })
      expect.fail('例外が発生するはず')
    } catch (err) {
      expect((err as Error & { code: string }).code).toBe('SAVE_WRITE_FAILED')
      expect((err as Error).message).toContain('disk full')
    }
  })
})

describe('handleSaveRead', () => {
  it('セーブデータを読み込んで返す', async () => {
    vi.mocked(fs.readFile).mockResolvedValueOnce(JSON.stringify(mockSaveData))

    const result = await handleSaveRead({ slotId: 1 })

    expect(fs.readFile).toHaveBeenCalledWith('/mock/userData/saves/slot1.json', 'utf-8')
    expect(result).toEqual(mockSaveData)
  })

  it('ファイルが存在しない場合 SAVE_NOT_FOUND エラーを投げる', async () => {
    const enoent = new Error('ENOENT') as NodeJS.ErrnoException
    enoent.code = 'ENOENT'
    vi.mocked(fs.readFile).mockRejectedValueOnce(enoent)

    try {
      await handleSaveRead({ slotId: 2 })
      expect.fail('例外が発生するはず')
    } catch (err) {
      expect((err as Error & { code: string }).code).toBe('SAVE_NOT_FOUND')
    }
  })

  it('JSONパース失敗時に SAVE_CORRUPTED エラーを投げる', async () => {
    vi.mocked(fs.readFile).mockResolvedValueOnce('invalid json{{{')

    try {
      await handleSaveRead({ slotId: 1 })
      expect.fail('例外が発生するはず')
    } catch (err) {
      expect((err as Error & { code: string }).code).toBe('SAVE_CORRUPTED')
    }
  })
})

describe('handleSaveList', () => {
  it('全スロットのメタデータ一覧を返す', async () => {
    vi.mocked(fs.readFile)
      .mockResolvedValueOnce(JSON.stringify(mockSaveData)) // auto.json
      .mockRejectedValueOnce(new Error('ENOENT')) // slot1.json（空）
      .mockRejectedValueOnce(new Error('ENOENT')) // slot2.json（空）
      .mockRejectedValueOnce(new Error('ENOENT')) // slot3.json（空）

    const result = await handleSaveList()

    expect(result).toHaveLength(4)
    expect(result[0]).toEqual({
      slotId: 0,
      isEmpty: false,
      savedAt: '2026-04-12T00:00:00Z',
      episode: 1,
      phase: 1,
      playTimeSeconds: 120,
    })
    expect(result[1]).toEqual({ slotId: 1, isEmpty: true })
    expect(result[2]).toEqual({ slotId: 2, isEmpty: true })
    expect(result[3]).toEqual({ slotId: 3, isEmpty: true })
  })
})

describe('handleSaveDelete', () => {
  it('セーブファイルを削除する', async () => {
    await handleSaveDelete({ slotId: 1 })

    expect(fs.unlink).toHaveBeenCalledWith('/mock/userData/saves/slot1.json')
  })

  it('ファイルが存在しない場合 SAVE_NOT_FOUND エラーを投げる', async () => {
    const enoent = new Error('ENOENT') as NodeJS.ErrnoException
    enoent.code = 'ENOENT'
    vi.mocked(fs.unlink).mockRejectedValueOnce(enoent)

    try {
      await handleSaveDelete({ slotId: 1 })
      expect.fail('例外が発生するはず')
    } catch (err) {
      expect((err as Error & { code: string }).code).toBe('SAVE_NOT_FOUND')
    }
  })
})
