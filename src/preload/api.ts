import { ipcRenderer } from 'electron'
import { IPC_CHANNELS } from './channels'

export const api = {
  getVersion: (): Promise<string> => ipcRenderer.invoke(IPC_CHANNELS.APP_GET_VERSION),
}

export type PreloadApi = typeof api
