import { app } from 'electron'
import { join } from 'node:path'
import * as fs from 'node:fs/promises'
import type { EpisodeUnlockProgress } from '@common/game-types'
import type { IPCErrorCode } from '@common/ipc-types'

const PROGRESS_FILE = 'episode-progress.json'

/** デフォルトの進捗（第1話のみ解放済み） */
const DEFAULT_PROGRESS: EpisodeUnlockProgress = {
  unlockedEpisodes: [1],
  completedEpisodes: [],
}

function getProgressPath(): string {
  return join(app.getPath('userData'), PROGRESS_FILE)
}

function createProgressError(message: string, code: IPCErrorCode): Error {
  const err = new Error(message)
  ;(err as Error & { code: IPCErrorCode }).code = code
  return err
}

/** episode:progress:read ハンドラ */
export async function handleEpisodeProgressRead(): Promise<EpisodeUnlockProgress> {
  const filePath = getProgressPath()
  let raw: string
  try {
    raw = await fs.readFile(filePath, 'utf-8')
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
      return { ...DEFAULT_PROGRESS }
    }
    throw err
  }
  try {
    return JSON.parse(raw) as EpisodeUnlockProgress
  } catch {
    return { ...DEFAULT_PROGRESS }
  }
}

/** episode:progress:write ハンドラ */
export async function handleEpisodeProgressWrite(progress: EpisodeUnlockProgress): Promise<void> {
  const filePath = getProgressPath()
  try {
    await fs.writeFile(filePath, JSON.stringify(progress, null, 2), 'utf-8')
  } catch (err) {
    throw createProgressError(
      `Failed to write episode progress: ${(err as Error).message}`,
      'PROGRESS_WRITE_FAILED',
    )
  }
}
