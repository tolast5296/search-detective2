/** IPC チャンネル名定数 */
export const IpcChannels = {
  // セーブ/ロード
  SAVE_WRITE: 'save:write',
  SAVE_READ: 'save:read',
  SAVE_LIST: 'save:list',
  SAVE_DELETE: 'save:delete',
  // エピソード
  EPISODE_LOAD: 'episode:load',
  EPISODE_PROGRESS: 'episode:progress',
  // システム
  APP_GET_VERSION: 'app:get-version',
  APP_QUIT: 'app:quit',
  // イベント（main→renderer プッシュ）
  EVENT_SAVE_LOADED: 'event:save-loaded',
} as const

/** IPC 応答の共通ラッパー型 */
export type IPCResult<T> = { success: true; data: T } | { success: false; error: IPCError }

export interface IPCError {
  code: IPCErrorCode
  message: string
  detail?: string
}

export type IPCErrorCode =
  | 'SAVE_NOT_FOUND'
  | 'SAVE_WRITE_FAILED'
  | 'SAVE_CORRUPTED'
  | 'EPISODE_NOT_FOUND'
  | 'INVALID_REQUEST'
  | 'UNKNOWN'
