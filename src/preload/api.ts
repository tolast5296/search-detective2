import { ipcRenderer } from 'electron'
import { IPC_CHANNELS } from './channels'
import type { PreloadAPI } from '@common/ipc-types'

export const api: PreloadAPI = {
  // invoke パターン: renderer→main リクエスト/レスポンス
  saveWrite: (slotId, data) => ipcRenderer.invoke(IPC_CHANNELS.SAVE_WRITE, { slotId, data }),
  saveRead: (slotId) => ipcRenderer.invoke(IPC_CHANNELS.SAVE_READ, { slotId }),
  saveList: () => ipcRenderer.invoke(IPC_CHANNELS.SAVE_LIST),
  saveDelete: (slotId) => ipcRenderer.invoke(IPC_CHANNELS.SAVE_DELETE, { slotId }),

  episodeLoad: (episodeNumber) => ipcRenderer.invoke(IPC_CHANNELS.EPISODE_LOAD, { episodeNumber }),
  episodeProgress: (request) => ipcRenderer.invoke(IPC_CHANNELS.EPISODE_PROGRESS, request),
  readEpisodeProgress: () => ipcRenderer.invoke(IPC_CHANNELS.EPISODE_UNLOCK_READ),
  writeEpisodeProgress: (progress) =>
    ipcRenderer.invoke(IPC_CHANNELS.EPISODE_UNLOCK_WRITE, progress),

  getVersion: () => ipcRenderer.invoke(IPC_CHANNELS.APP_GET_VERSION),
  getDisplayInfo: () => ipcRenderer.invoke(IPC_CHANNELS.DISPLAY_GET_INFO),

  // send パターン: renderer→main 一方向通知
  quit: () => ipcRenderer.send(IPC_CHANNELS.APP_QUIT),

  // on パターン: main→renderer イベントリスナー
  onSaveLoaded: (callback) =>
    ipcRenderer.on(IPC_CHANNELS.EVENT_SAVE_LOADED, (_event, data) => callback(data)),

  onZoomFactorChanged: (callback) =>
    ipcRenderer.on(IPC_CHANNELS.EVENT_ZOOM_FACTOR_CHANGED, (_event, factor) => callback(factor)),

  removeAllListeners: () => {
    ipcRenderer.removeAllListeners(IPC_CHANNELS.EVENT_SAVE_LOADED)
    ipcRenderer.removeAllListeners(IPC_CHANNELS.EVENT_ZOOM_FACTOR_CHANGED)
  },
}
