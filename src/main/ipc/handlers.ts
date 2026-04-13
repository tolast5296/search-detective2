import { ipcMain } from 'electron'
import { IPC_CHANNELS } from '@common/ipc-types'
import { wrapHandler } from './utils'
import { handleSaveWrite, handleSaveRead, handleSaveList, handleSaveDelete } from './save'
import { handleEpisodeLoad, handleEpisodeProgress } from './episode'
import { handleEpisodeProgressRead, handleEpisodeProgressWrite } from './episodeProgress'
import { handleGetVersion, handleQuit } from './app'

/** 全 IPC ハンドラを登録する。アプリ起動時に1回呼び出す */
export function registerIPCHandlers(): void {
  // セーブ/ロード（invoke パターン）
  ipcMain.handle(IPC_CHANNELS.SAVE_WRITE, wrapHandler(handleSaveWrite))
  ipcMain.handle(IPC_CHANNELS.SAVE_READ, wrapHandler(handleSaveRead))
  ipcMain.handle(IPC_CHANNELS.SAVE_LIST, wrapHandler(handleSaveList))
  ipcMain.handle(IPC_CHANNELS.SAVE_DELETE, wrapHandler(handleSaveDelete))

  // エピソード（invoke パターン）
  ipcMain.handle(IPC_CHANNELS.EPISODE_LOAD, wrapHandler(handleEpisodeLoad))
  ipcMain.handle(IPC_CHANNELS.EPISODE_PROGRESS, wrapHandler(handleEpisodeProgress))
  ipcMain.handle(IPC_CHANNELS.EPISODE_UNLOCK_READ, wrapHandler(handleEpisodeProgressRead))
  ipcMain.handle(IPC_CHANNELS.EPISODE_UNLOCK_WRITE, wrapHandler(handleEpisodeProgressWrite))

  // システム（invoke パターン）
  ipcMain.handle(IPC_CHANNELS.APP_GET_VERSION, wrapHandler(handleGetVersion))

  // システム（send パターン: 一方向通知）
  ipcMain.on(IPC_CHANNELS.APP_QUIT, handleQuit)
}
