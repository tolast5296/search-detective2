import { describe, it, expect } from 'vitest'
import { wrapHandler } from './utils'
import type { IPCResult, IPCErrorCode } from '@common/ipc-types'

describe('wrapHandler', () => {
  const dummyEvent = {} as Electron.IpcMainInvokeEvent

  it('成功時に IPCResult<T> の success 形式を返す', async () => {
    const handler = async (req: { value: number }) => req.value * 2
    const wrapped = wrapHandler(handler)

    const result = await wrapped(dummyEvent, { value: 5 })

    expect(result).toEqual({ success: true, data: 10 })
  })

  it('引数なしのハンドラでも動作する', async () => {
    const handler = async () => 'hello'
    const wrapped = wrapHandler(handler)

    const result = await wrapped(dummyEvent, undefined)

    expect(result).toEqual({ success: true, data: 'hello' })
  })

  it('例外発生時に IPCResult の error 形式を返す', async () => {
    const handler = async () => {
      throw new Error('something went wrong')
    }
    const wrapped = wrapHandler(handler)

    const result = await wrapped(dummyEvent, undefined)

    expect(result).toEqual({
      success: false,
      error: {
        code: 'UNKNOWN',
        message: 'something went wrong',
      },
    })
  })

  it('code プロパティ付きの例外から IPCErrorCode を抽出する', async () => {
    const handler = async () => {
      const err = new Error('not found')
      ;(err as Error & { code: IPCErrorCode }).code = 'SAVE_NOT_FOUND'
      throw err
    }
    const wrapped = wrapHandler(handler)

    const result = await wrapped(dummyEvent, undefined)

    expect(result).toEqual({
      success: false,
      error: {
        code: 'SAVE_NOT_FOUND',
        message: 'not found',
      },
    })
  })

  it('Error 以外の throw でも message を文字列化する', async () => {
    const handler = async () => {
      throw 'string error'
    }
    const wrapped = wrapHandler(handler)

    const result = (await wrapped(dummyEvent, undefined)) as IPCResult<never>

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.code).toBe('UNKNOWN')
      expect(result.error.message).toBe('string error')
    }
  })
})
