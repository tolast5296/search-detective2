import type { BaseRecord } from './types/records'
import type { SceneData, PhaseTransitionTriggers } from './types/novel'
import type {
  EpisodeUnlockProgress,
  HypothesisCard,
  EliminationPairing,
  ComparisonDefinition,
  RebuttalConfig,
} from './game-types'

/** IPC チャンネル名定数（ipc_design.md §6.3） */
export const IPC_CHANNELS = {
  // セーブ/ロード
  SAVE_WRITE: 'save:write',
  SAVE_READ: 'save:read',
  SAVE_LIST: 'save:list',
  SAVE_DELETE: 'save:delete',
  // エピソード
  EPISODE_LOAD: 'episode:load',
  EPISODE_PROGRESS: 'episode:progress',
  EPISODE_UNLOCK_READ: 'episode:unlock-read',
  EPISODE_UNLOCK_WRITE: 'episode:unlock-write',
  // システム
  APP_GET_VERSION: 'app:get-version',
  APP_QUIT: 'app:quit',
  // ディスプレイ
  DISPLAY_GET_INFO: 'display:get-info',
  // イベント（main→renderer プッシュ）
  EVENT_SAVE_LOADED: 'event:save-loaded',
  EVENT_ZOOM_FACTOR_CHANGED: 'event:zoom-factor-changed',
} as const

/** IPC チャンネル名の合成型（ipc_design.md §6.3） */
export type IPCChannel = (typeof IPC_CHANNELS)[keyof typeof IPC_CHANNELS]

/** IPC 応答の共通ラッパー型（ipc_design.md §5） */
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
  | 'PROGRESS_WRITE_FAILED'
  | 'UNKNOWN'

// ===== セーブ/ロード型（ipc_design.md §5） =====

export interface SaveWriteRequest {
  slotId: number
  data: SaveData
}

export interface SaveReadRequest {
  slotId: number
}

export interface SaveDeleteRequest {
  slotId: number
}

export interface SaveData {
  version: number
  game: Record<string, unknown>
  search: Record<string, unknown>
  meta: SaveMeta
}

export interface SaveMeta {
  episodeNumber: number
  savedAt: string
  playTime: number
}

/** セーブスロットメタデータ（save_load.md §2.2） */
export interface SaveSlotMeta {
  slotId: number
  isEmpty: boolean
  savedAt?: string
  episode?: number
  phase?: number
  subPhase?: string | null
  playTimeSeconds?: number
  isEnding?: boolean
}

// ===== エピソード型（ipc_design.md §5） =====

export interface EpisodeLoadRequest {
  episodeNumber: number
}

export interface EpisodeData {
  episodeNumber: number
  title: string
  records: BaseRecord[]
  script: EpisodeScript
  searchHints: SearchHint[]
  hypotheses?: HypothesisCard[]
  eliminationPairings?: EliminationPairing[]
  comparisonDefinitions?: ComparisonDefinition[]
  rebuttalScenario?: RebuttalConfig
}

export interface EpisodeScript {
  scenes: SceneData[]
  startingSceneId: string
  phaseTransitionTriggers: PhaseTransitionTriggers
}

export interface SearchHint {
  triggerId: string
  hintText: string
  phase: number
  hintLevel?: number
  triggerCondition?: string
}

export interface EpisodeProgressRequest {
  episodeNumber: number
  action: 'read' | 'write'
  progress?: EpisodeProgress
}

export interface EpisodeProgress {
  episodeNumber: number
  phase: number
  subPhase: string | null
  completedAt?: string
}

// ===== ディスプレイ型（design_system.md §10） =====

export interface DisplayInfo {
  zoomFactor: number
  physicalWidth: number
  physicalHeight: number
  scaleFactor: number
}

// ===== Preload API（ipc_design.md §6） =====

export interface PreloadAPI {
  saveWrite(slotId: number, data: SaveData): Promise<IPCResult<void>>
  saveRead(slotId: number): Promise<IPCResult<SaveData>>
  saveList(): Promise<IPCResult<SaveSlotMeta[]>>
  saveDelete(slotId: number): Promise<IPCResult<void>>
  episodeLoad(episodeNumber: number): Promise<IPCResult<EpisodeData>>
  episodeProgress(request: EpisodeProgressRequest): Promise<IPCResult<EpisodeProgress>>
  readEpisodeProgress(): Promise<IPCResult<EpisodeUnlockProgress>>
  writeEpisodeProgress(progress: EpisodeUnlockProgress): Promise<IPCResult<void>>
  getVersion(): Promise<IPCResult<string>>
  getDisplayInfo(): Promise<IPCResult<DisplayInfo>>
  quit(): void
  onSaveLoaded(callback: (data: SaveData) => void): void
  onZoomFactorChanged(callback: (factor: number) => void): void
  removeAllListeners(): void
}
