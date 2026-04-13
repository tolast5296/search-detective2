import { describe, it, expect } from 'vitest'
import { SE_EVENTS, SE_DEFINITIONS, type SeEventId } from './seDefinitions'

describe('seDefinitions', () => {
  it('SE_EVENTSに20個のイベントが定義されている', () => {
    const eventIds = Object.keys(SE_EVENTS)
    expect(eventIds).toHaveLength(20)
  })

  it('全SE_EVENTSに対応するSE_DEFINITIONSエントリが存在する', () => {
    const eventIds = Object.values(SE_EVENTS) as SeEventId[]
    for (const id of eventIds) {
      expect(SE_DEFINITIONS[id]).toBeDefined()
    }
  })

  it('MVPでは全てのfilePathがnull', () => {
    const definitions = Object.values(SE_DEFINITIONS)
    for (const def of definitions) {
      expect(def.filePath).toBeNull()
    }
  })

  it('全てのdefaultVolumeが0〜1.0の範囲内', () => {
    const definitions = Object.values(SE_DEFINITIONS)
    for (const def of definitions) {
      expect(def.defaultVolume).toBeGreaterThanOrEqual(0)
      expect(def.defaultVolume).toBeLessThanOrEqual(1)
    }
  })

  it('おっふSEのdefaultVolumeが1.0（最大）', () => {
    expect(SE_DEFINITIONS[SE_EVENTS.OFU_BASIC].defaultVolume).toBe(1.0)
    expect(SE_DEFINITIONS[SE_EVENTS.OFU_ENHANCED].defaultVolume).toBe(1.0)
    expect(SE_DEFINITIONS[SE_EVENTS.OFU_CLIMAX].defaultVolume).toBe(1.0)
  })
})
