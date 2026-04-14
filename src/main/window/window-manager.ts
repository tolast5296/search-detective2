import { BrowserWindow, screen, ipcMain } from 'electron'
import { join } from 'node:path'
import { IPC_CHANNELS } from '@common/ipc-types'
import type { DisplayInfo } from '@common/ipc-types'
import {
  loadWindowState,
  saveWindowState,
  validateBounds,
  MIN_WIDTH,
  MIN_HEIGHT,
} from './window-state'
import type { WindowState } from './window-state'
import { computeFinalZoom, zoomIn, zoomOut, resetUserZoom } from './zoom-state'
import { setupApplicationMenu } from './app-menu'

let mainWindow: BrowserWindow | null = null

/** デバウンス用タイマー */
let saveTimer: ReturnType<typeof setTimeout> | null = null
const SAVE_DEBOUNCE_MS = 300

/** 現在のウィンドウ状態をキャッシュ */
let currentState: WindowState | null = null

/**
 * メインウィンドウを作成する。
 * ウィンドウ状態の復元・zoomFactor計算・イベント登録を行う。
 */
export async function createMainWindow(): Promise<BrowserWindow> {
  const savedState = await loadWindowState()
  const displays = screen.getAllDisplays().map((d) => d.bounds)
  const state = validateBounds(savedState, displays)
  currentState = { ...state }

  mainWindow = new BrowserWindow({
    width: state.width,
    height: state.height,
    x: state.x === -1 ? undefined : state.x,
    y: state.y === -1 ? undefined : state.y,
    minWidth: MIN_WIDTH,
    minHeight: MIN_HEIGHT,
    autoHideMenuBar: true,
    useContentSize: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })

  if (state.isMaximized) {
    mainWindow.maximize()
  }

  // コンテンツ読み込み完了後に初回 zoomFactor を設定
  mainWindow.webContents.on('did-finish-load', () => {
    applyZoomFactor()
  })

  registerWindowEvents(mainWindow)
  registerDisplayEvents()
  registerDisplayIPCHandler()
  setupApplicationMenu({
    onZoomIn: () => {
      zoomIn()
      applyZoomFactor()
    },
    onZoomOut: () => {
      zoomOut()
      applyZoomFactor()
    },
    onZoomReset: () => {
      resetUserZoom()
      applyZoomFactor()
    },
  })
  loadContent(mainWindow)

  return mainWindow
}

/** メインウィンドウ参照を取得する */
export function getMainWindow(): BrowserWindow | null {
  return mainWindow
}

/** コンテンツを読み込む */
function loadContent(win: BrowserWindow): void {
  if (process.env.ELECTRON_RENDERER_URL) {
    win.loadURL(process.env.ELECTRON_RENDERER_URL)
  } else {
    win.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

/** 現在のコンテンツサイズから zoomFactor を計算・適用する */
function applyZoomFactor(): void {
  if (!mainWindow) return
  const [contentWidth] = mainWindow.getContentSize()
  const factor = computeFinalZoom(contentWidth)
  mainWindow.webContents.setZoomFactor(factor)
  mainWindow.webContents.send(IPC_CHANNELS.EVENT_ZOOM_FACTOR_CHANGED, factor)
}

/** 現在のディスプレイ情報を取得する */
function getCurrentDisplayInfo(): DisplayInfo {
  const win = mainWindow
  if (!win) {
    const primary = screen.getPrimaryDisplay()
    return {
      zoomFactor: 1.0,
      physicalWidth: primary.size.width,
      physicalHeight: primary.size.height,
      scaleFactor: primary.scaleFactor,
    }
  }

  const [contentWidth] = win.getContentSize()
  const display = screen.getDisplayMatching(win.getBounds())
  return {
    zoomFactor: computeFinalZoom(contentWidth),
    physicalWidth: display.size.width,
    physicalHeight: display.size.height,
    scaleFactor: display.scaleFactor,
  }
}

/** ウィンドウイベント（リサイズ・移動・最大化・クローズ）を登録する */
function registerWindowEvents(win: BrowserWindow): void {
  win.on('resize', () => {
    if (!win.isMaximized()) updateCachedBounds(win)
    applyZoomFactor()
    debouncedSave()
  })

  win.on('move', () => {
    if (!win.isMaximized()) updateCachedBounds(win)
    debouncedSave()
  })

  win.on('maximize', () => {
    if (currentState) currentState.isMaximized = true
    applyZoomFactor()
    debouncedSave()
  })

  win.on('unmaximize', () => {
    if (currentState) currentState.isMaximized = false
    updateCachedBounds(win)
    applyZoomFactor()
    debouncedSave()
  })

  win.on('close', () => {
    if (saveTimer) clearTimeout(saveTimer)
    if (currentState) {
      saveWindowState(currentState).catch(() => {})
    }
  })

  win.on('closed', () => {
    mainWindow = null
    currentState = null
  })
}

/** ディスプレイメトリクス変更イベントを登録する */
function registerDisplayEvents(): void {
  screen.on('display-metrics-changed', () => {
    applyZoomFactor()
  })

  screen.on('display-removed', () => {
    if (!mainWindow || !currentState) return
    const displays = screen.getAllDisplays().map((d) => d.bounds)
    const validated = validateBounds(currentState, displays)
    if (validated.x === -1 || validated.y === -1) {
      mainWindow.center()
    }
    applyZoomFactor()
  })
}

/** display:get-info IPC ハンドラを登録する */
function registerDisplayIPCHandler(): void {
  if (!ipcMain.listenerCount(IPC_CHANNELS.DISPLAY_GET_INFO)) {
    ipcMain.handle(IPC_CHANNELS.DISPLAY_GET_INFO, async () => {
      try {
        const data = getCurrentDisplayInfo()
        return { success: true as const, data }
      } catch (err) {
        return {
          success: false as const,
          error: {
            code: 'UNKNOWN' as const,
            message: err instanceof Error ? err.message : String(err),
          },
        }
      }
    })
  }
}

/** キャッシュされたウィンドウ位置・サイズを更新する */
function updateCachedBounds(win: BrowserWindow): void {
  if (!currentState) return
  const bounds = win.getBounds()
  currentState.x = bounds.x
  currentState.y = bounds.y
  currentState.width = bounds.width
  currentState.height = bounds.height
}

/** デバウンス付きのウィンドウ状態保存 */
function debouncedSave(): void {
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    if (currentState) {
      saveWindowState(currentState).catch(() => {})
    }
  }, SAVE_DEBOUNCE_MS)
}
