import { app } from 'electron'
import { join } from 'node:path'
import * as fs from 'node:fs/promises'

/** ウィンドウの位置・サイズ・最大化状態 */
export interface WindowState {
  x: number
  y: number
  width: number
  height: number
  isMaximized: boolean
}

/** ディスプレイの矩形情報（Electron Display 型の簡易版） */
export interface DisplayBounds {
  x: number
  y: number
  width: number
  height: number
}

/** 最小ウィンドウサイズ（responsive_a11y.md §1.3） */
export const MIN_WIDTH = 1280
export const MIN_HEIGHT = 720

/** デフォルトウィンドウサイズ */
export const DEFAULT_WIDTH = 1440
export const DEFAULT_HEIGHT = 900

/** x/y 未設定時のセンチネル値（Electron に auto-center させる） */
const SENTINEL = -1

const STATE_FILE = 'window-state.json'

export const DEFAULT_WINDOW_STATE: WindowState = {
  x: SENTINEL,
  y: SENTINEL,
  width: DEFAULT_WIDTH,
  height: DEFAULT_HEIGHT,
  isMaximized: false,
}

/**
 * 生の JSON 文字列を WindowState にパースする。
 * 不正な入力はデフォルト値にフォールバックする。
 */
export function parseWindowState(raw: string): WindowState {
  try {
    const obj: unknown = JSON.parse(raw)
    if (typeof obj !== 'object' || obj === null) return { ...DEFAULT_WINDOW_STATE }
    const o = obj as Record<string, unknown>
    return {
      x: typeof o.x === 'number' ? o.x : SENTINEL,
      y: typeof o.y === 'number' ? o.y : SENTINEL,
      width: typeof o.width === 'number' ? Math.max(o.width, MIN_WIDTH) : DEFAULT_WIDTH,
      height: typeof o.height === 'number' ? Math.max(o.height, MIN_HEIGHT) : DEFAULT_HEIGHT,
      isMaximized: typeof o.isMaximized === 'boolean' ? o.isMaximized : false,
    }
  } catch {
    return { ...DEFAULT_WINDOW_STATE }
  }
}

/**
 * ウィンドウ位置がいずれかのディスプレイ上にあるか検証する。
 * 前回のモニタが切断されている場合はセンチネル値に戻す（プライマリモニタ中央配置）。
 */
export function validateBounds(state: WindowState, displays: DisplayBounds[]): WindowState {
  if (state.x === SENTINEL || state.y === SENTINEL) return state
  if (displays.length === 0) return { ...state, x: SENTINEL, y: SENTINEL }

  const isVisible = displays.some((d) => {
    const overlapX = state.x < d.x + d.width && state.x + state.width > d.x
    const overlapY = state.y < d.y + d.height && state.y + state.height > d.y
    return overlapX && overlapY
  })

  if (!isVisible) return { ...state, x: SENTINEL, y: SENTINEL }
  return state
}

function getStatePath(): string {
  return join(app.getPath('userData'), STATE_FILE)
}

/** userData/window-state.json からウィンドウ状態を読み込む */
export async function loadWindowState(): Promise<WindowState> {
  try {
    const raw = await fs.readFile(getStatePath(), 'utf-8')
    return parseWindowState(raw)
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
      return { ...DEFAULT_WINDOW_STATE }
    }
    return { ...DEFAULT_WINDOW_STATE }
  }
}

/** userData/window-state.json にウィンドウ状態を保存する */
export async function saveWindowState(state: WindowState): Promise<void> {
  await fs.writeFile(getStatePath(), JSON.stringify(state, null, 2), 'utf-8')
}
