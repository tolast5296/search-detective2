import { ipcRenderer } from 'electron'
import { IpcChannels } from './channels'

export const api = {
  getVersion: (): Promise<string> => ipcRenderer.invoke(IpcChannels.APP_GET_VERSION),
}

export type PreloadApi = typeof api
