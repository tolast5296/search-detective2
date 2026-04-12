import { describe, it, expect } from 'vitest'
import type {
  RecordType,
  RecordStatus,
  SortOrder,
  SearchForm,
  ValidationError,
  ResultItem,
  HistoryItem,
  DetailRecord,
  SearchState,
} from './search'

describe('search 型 export の検証', () => {
  it('全型が import 可能', () => {
    const _check:
      | RecordType
      | RecordStatus
      | SortOrder
      | SearchForm
      | ValidationError
      | ResultItem
      | HistoryItem
      | DetailRecord
      | SearchState
      | undefined = undefined
    expect(_check).toBeUndefined()
  })
})
