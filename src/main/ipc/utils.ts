import type { IPCResult, IPCErrorCode } from '@common/ipc-types'

/** ipcMain.handle のハンドラをラップし、例外を IPCResult に変換する（ipc_design.md §7.1） */
export function wrapHandler<TReq, TRes>(
  handler: (request: TReq) => Promise<TRes>,
): (event: Electron.IpcMainInvokeEvent, request: TReq) => Promise<IPCResult<TRes>> {
  return async (_event, request) => {
    try {
      const data = await handler(request)
      return { success: true, data }
    } catch (err) {
      return {
        success: false,
        error: {
          code: (err as { code?: IPCErrorCode }).code ?? 'UNKNOWN',
          message: err instanceof Error ? err.message : String(err),
        },
      }
    }
  }
}
