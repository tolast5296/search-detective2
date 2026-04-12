import { app } from 'electron'

/** app:get-version ハンドラ */
export async function handleGetVersion(): Promise<string> {
  return app.getVersion()
}

/** app:quit ハンドラ（send パターン: 応答なし） */
export function handleQuit(): void {
  app.quit()
}
