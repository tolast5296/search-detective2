import { describe, it, expect } from 'vitest'
import type {
  RecordReference,
  BaseRecord,
  PatentRecord,
  TrademarkRecord,
  DesignRecord,
} from './records'

describe('records 型 export の検証', () => {
  it('全型が import 可能', () => {
    const _check:
      | RecordReference
      | BaseRecord
      | PatentRecord
      | TrademarkRecord
      | DesignRecord
      | undefined = undefined
    expect(_check).toBeUndefined()
  })
})
