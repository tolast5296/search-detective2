import { describe, it, expect, vi, beforeEach } from 'vitest'

const episode1Data = {
  episodeNumber: 1,
  title: '看板娘の名前',
  records: [
    { managementId: 'R-TM1-01', type: 'trademark', title: '九十九屋', role: 'main' },
    { managementId: 'R-TM1-02', type: 'trademark', title: '九十九里の風', role: 'filler' },
    { managementId: 'R-TM1-03', type: 'trademark', title: 'つくも堂', role: 'filler' },
    { managementId: 'R-TMX-01', type: 'trademark', title: 'TSUKUMO', role: 'noise' },
  ],
  script: {
    scenes: [],
    startingSceneId: '',
    phaseTransitionTriggers: { toPhase2: '', toEnding: '' },
  },
  searchHints: [],
}

vi.mock('electron', () => ({
  app: {
    getAppPath: vi.fn(() => '/mock/app'),
    isPackaged: false,
  },
}))

vi.mock('node:fs/promises', () => ({
  readFile: vi.fn(async () => JSON.stringify(episode1Data)),
}))

import * as fs from 'node:fs/promises'
import { handleEpisodeLoad, handleEpisodeProgress } from './episode'

beforeEach(() => {
  vi.clearAllMocks()
})

describe('handleEpisodeLoad', () => {
  it('エピソード1のJSONデータを読み込んでEpisodeDataとして返す', async () => {
    const result = await handleEpisodeLoad({ episodeNumber: 1 })

    expect(fs.readFile).toHaveBeenCalledWith(
      '/mock/app/src/renderer/data/episodes/episode1.json',
      'utf-8',
    )
    expect(result.episodeNumber).toBe(1)
    expect(result.title).toBe('看板娘の名前')
    expect(result.records).toHaveLength(4)
  })

  it('レコードが4件含まれ管理IDが正しい', async () => {
    const result = await handleEpisodeLoad({ episodeNumber: 1 })
    const ids = result.records.map((r) => r.managementId)

    expect(ids).toEqual(['R-TM1-01', 'R-TM1-02', 'R-TM1-03', 'R-TMX-01'])
  })

  it('範囲外のエピソード番号でEPISODE_NOT_FOUNDエラーを投げる', async () => {
    try {
      await handleEpisodeLoad({ episodeNumber: 0 })
      expect.fail('例外が発生するはず')
    } catch (err) {
      expect((err as Error & { code: string }).code).toBe('EPISODE_NOT_FOUND')
    }

    try {
      await handleEpisodeLoad({ episodeNumber: 6 })
      expect.fail('例外が発生するはず')
    } catch (err) {
      expect((err as Error & { code: string }).code).toBe('EPISODE_NOT_FOUND')
    }
  })

  it('JSONファイルが存在しない場合にEPISODE_NOT_FOUNDエラーを投げる', async () => {
    const enoent = new Error('ENOENT') as NodeJS.ErrnoException
    enoent.code = 'ENOENT'
    vi.mocked(fs.readFile).mockRejectedValueOnce(enoent)

    try {
      await handleEpisodeLoad({ episodeNumber: 2 })
      expect.fail('例外が発生するはず')
    } catch (err) {
      expect((err as Error & { code: string }).code).toBe('EPISODE_NOT_FOUND')
      expect((err as Error).message).toContain('not found')
    }
  })

  it('JSONパースに失敗した場合にEPISODE_NOT_FOUNDエラーを投げる', async () => {
    vi.mocked(fs.readFile).mockResolvedValueOnce('invalid json{{{')

    try {
      await handleEpisodeLoad({ episodeNumber: 1 })
      expect.fail('例外が発生するはず')
    } catch (err) {
      expect((err as Error & { code: string }).code).toBe('EPISODE_NOT_FOUND')
      expect((err as Error).message).toContain('Failed to load')
    }
  })

  it('パッケージ版ではprocess.resourcesPathからデータを読み込む', async () => {
    const { app } = await import('electron')
    const originalIsPackaged = app.isPackaged
    const originalResourcesPath = process.resourcesPath

    try {
      Object.defineProperty(app, 'isPackaged', { value: true, configurable: true })
      Object.defineProperty(process, 'resourcesPath', {
        value: '/mock/resources',
        configurable: true,
      })

      await handleEpisodeLoad({ episodeNumber: 1 })

      expect(fs.readFile).toHaveBeenCalledWith(
        '/mock/resources/data/episodes/episode1.json',
        'utf-8',
      )
    } finally {
      Object.defineProperty(app, 'isPackaged', {
        value: originalIsPackaged,
        configurable: true,
      })
      Object.defineProperty(process, 'resourcesPath', {
        value: originalResourcesPath,
        configurable: true,
      })
    }
  })
})

describe('handleEpisodeProgress', () => {
  it('スタブとしてリクエストのフェーズ情報を返す', async () => {
    const result = await handleEpisodeProgress({
      episodeNumber: 1,
      action: 'read',
    })

    expect(result.episodeNumber).toBe(1)
    expect(result.phase).toBe(1)
    expect(result.subPhase).toBeNull()
  })

  it('範囲外のエピソード番号でEPISODE_NOT_FOUNDエラーを投げる', async () => {
    try {
      await handleEpisodeProgress({ episodeNumber: 0, action: 'read' })
      expect.fail('例外が発生するはず')
    } catch (err) {
      expect((err as Error & { code: string }).code).toBe('EPISODE_NOT_FOUND')
    }
  })
})
