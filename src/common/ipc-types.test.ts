import { describe, it, expect } from 'vitest'
import { IPC_CHANNELS } from './ipc-types'
import type {
  IPCResult,
  IPCError,
  IPCErrorCode,
  IPCChannel,
  SaveWriteRequest,
  SaveReadRequest,
  SaveDeleteRequest,
  SaveData,
  SaveMeta,
  SaveSlotMeta,
  EpisodeLoadRequest,
  EpisodeData,
  EpisodeScript,
  SearchHint,
  EpisodeProgressRequest,
  EpisodeProgress,
  DisplayInfo,
  PreloadAPI,
} from './ipc-types'

describe('IPC_CHANNELS', () => {
  it('全11チャンネル + 2イベントが定義されている', () => {
    expect(Object.keys(IPC_CHANNELS)).toHaveLength(13)
  })

  it('チャンネル名が domain:action 形式に準拠している', () => {
    for (const channel of Object.values(IPC_CHANNELS)) {
      expect(channel).toMatch(/^[a-z]+:[a-z-]+$/)
    }
  })
})

describe('IPC型 export の検証', () => {
  it('IPC リクエスト/レスポンス型が import 可能', () => {
    const _check:
      | IPCResult<unknown>
      | IPCError
      | IPCErrorCode
      | IPCChannel
      | SaveWriteRequest
      | SaveReadRequest
      | SaveDeleteRequest
      | SaveData
      | SaveMeta
      | SaveSlotMeta
      | EpisodeLoadRequest
      | EpisodeData
      | EpisodeScript
      | SearchHint
      | EpisodeProgressRequest
      | EpisodeProgress
      | DisplayInfo
      | PreloadAPI
      | undefined = undefined
    expect(_check).toBeUndefined()
  })
})
