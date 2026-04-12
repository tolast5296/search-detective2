import { describe, it, expect } from 'vitest'
import { IpcChannels } from './ipc-types'

describe('IpcChannels', () => {
  it('全8チャンネル + 1イベントが定義されている', () => {
    expect(Object.keys(IpcChannels)).toHaveLength(9)
  })

  it('チャンネル名が domain:action 形式に準拠している', () => {
    for (const channel of Object.values(IpcChannels)) {
      expect(channel).toMatch(/^[a-z]+:[a-z-]+$/)
    }
  })
})
