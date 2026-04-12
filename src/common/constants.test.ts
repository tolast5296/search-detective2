import { describe, it, expect } from 'vitest'
import { APP_NAME, APP_VERSION } from './constants'

describe('constants', () => {
  it('APP_NAME が正しく定義されている', () => {
    expect(APP_NAME).toBe('検索探偵パテ太郎')
  })

  it('APP_VERSION が正しく定義されている', () => {
    expect(APP_VERSION).toBe('0.1.0')
  })
})
