import { describe, it, expect, vi, beforeEach } from 'vitest'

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

import {
  parseWindowState,
  validateBounds,
  loadWindowState,
  saveWindowState,
  DEFAULT_WINDOW_STATE,
  MIN_WIDTH,
  MIN_HEIGHT,
} from './window-state'
import type { WindowState, DisplayBounds } from './window-state'

beforeEach(() => {
  vi.clearAllMocks()
})

// ===== parseWindowState =====

describe('parseWindowState', () => {
  it('正常な JSON をパースする', () => {
    const state: WindowState = { x: 100, y: 200, width: 1600, height: 900, isMaximized: false }
    const result = parseWindowState(JSON.stringify(state))
    expect(result).toEqual(state)
  })

  it('不正な JSON でデフォルト値を返す', () => {
    expect(parseWindowState('invalid{{')).toEqual(DEFAULT_WINDOW_STATE)
  })

  it('null をパースするとデフォルト値を返す', () => {
    expect(parseWindowState('null')).toEqual(DEFAULT_WINDOW_STATE)
  })

  it('配列をパースするとデフォルト値を返す', () => {
    expect(parseWindowState('[1,2,3]')).toEqual(DEFAULT_WINDOW_STATE)
  })

  it('フィールド欠損時にデフォルト値で補完する', () => {
    const result = parseWindowState('{"width": 1800}')
    expect(result.x).toBe(-1)
    expect(result.y).toBe(-1)
    expect(result.width).toBe(1800)
    expect(result.height).toBe(DEFAULT_WINDOW_STATE.height)
    expect(result.isMaximized).toBe(false)
  })

  it('width が最小値未満の場合にクランプする', () => {
    const result = parseWindowState('{"width": 800, "height": 600}')
    expect(result.width).toBe(MIN_WIDTH)
    expect(result.height).toBe(MIN_HEIGHT)
  })

  it('isMaximized が boolean 以外の場合に false にする', () => {
    const result = parseWindowState('{"isMaximized": "yes"}')
    expect(result.isMaximized).toBe(false)
  })
})

// ===== validateBounds =====

describe('validateBounds', () => {
  const primaryDisplay: DisplayBounds = { x: 0, y: 0, width: 1920, height: 1080 }
  const secondaryDisplay: DisplayBounds = { x: 1920, y: 0, width: 2560, height: 1440 }

  it('ウィンドウがディスプレイ内にある場合はそのまま返す', () => {
    const state: WindowState = { x: 100, y: 100, width: 1440, height: 900, isMaximized: false }
    expect(validateBounds(state, [primaryDisplay])).toEqual(state)
  })

  it('ウィンドウがセカンダリモニタ上にある場合はそのまま返す', () => {
    const state: WindowState = { x: 2000, y: 100, width: 1440, height: 900, isMaximized: false }
    expect(validateBounds(state, [primaryDisplay, secondaryDisplay])).toEqual(state)
  })

  it('前回のモニタが切断された場合、センチネル値にリセットする', () => {
    const state: WindowState = { x: 2000, y: 100, width: 1440, height: 900, isMaximized: false }
    const result = validateBounds(state, [primaryDisplay])
    expect(result.x).toBe(-1)
    expect(result.y).toBe(-1)
    expect(result.width).toBe(1440)
  })

  it('ディスプレイリストが空の場合、センチネル値にリセットする', () => {
    const state: WindowState = { x: 100, y: 100, width: 1440, height: 900, isMaximized: false }
    const result = validateBounds(state, [])
    expect(result.x).toBe(-1)
    expect(result.y).toBe(-1)
  })

  it('x/y がセンチネル値（-1）の場合はそのまま返す', () => {
    const state: WindowState = { x: -1, y: -1, width: 1440, height: 900, isMaximized: false }
    expect(validateBounds(state, [primaryDisplay])).toEqual(state)
  })

  it('ウィンドウが一部でもディスプレイに重なっていれば有効とする', () => {
    const state: WindowState = { x: -100, y: -50, width: 1440, height: 900, isMaximized: false }
    expect(validateBounds(state, [primaryDisplay])).toEqual(state)
  })
})

// ===== loadWindowState =====

describe('loadWindowState', () => {
  it('ファイルが存在する場合、保存された状態を返す', async () => {
    const saved: WindowState = { x: 50, y: 50, width: 1600, height: 900, isMaximized: true }
    mockReadFile.mockResolvedValueOnce(JSON.stringify(saved))

    const result = await loadWindowState()

    expect(mockReadFile).toHaveBeenCalledWith('/mock/userData/window-state.json', 'utf-8')
    expect(result).toEqual(saved)
  })

  it('ファイルが存在しない場合、デフォルト値を返す', async () => {
    const enoent = new Error('ENOENT') as NodeJS.ErrnoException
    enoent.code = 'ENOENT'
    mockReadFile.mockRejectedValueOnce(enoent)

    const result = await loadWindowState()
    expect(result).toEqual(DEFAULT_WINDOW_STATE)
  })

  it('ファイルが壊れている場合、デフォルト値を返す', async () => {
    mockReadFile.mockResolvedValueOnce('not valid json!!!')

    const result = await loadWindowState()
    expect(result).toEqual(DEFAULT_WINDOW_STATE)
  })
})

// ===== saveWindowState =====

describe('saveWindowState', () => {
  it('ウィンドウ状態を JSON ファイルに書き込む', async () => {
    mockWriteFile.mockResolvedValueOnce(undefined)

    const state: WindowState = { x: 100, y: 200, width: 1440, height: 900, isMaximized: false }
    await saveWindowState(state)

    expect(mockWriteFile).toHaveBeenCalledWith(
      '/mock/userData/window-state.json',
      JSON.stringify(state, null, 2),
      'utf-8',
    )
  })

  it('書き込み失敗時に例外を伝播する', async () => {
    mockWriteFile.mockRejectedValueOnce(new Error('disk full'))

    const state: WindowState = { x: 0, y: 0, width: 1440, height: 900, isMaximized: false }
    await expect(saveWindowState(state)).rejects.toThrow('disk full')
  })
})
