import { join } from 'path'
import { app } from 'electron'
import * as fs from 'node:fs/promises'
import type {
  EpisodeLoadRequest,
  EpisodeData,
  EpisodeProgressRequest,
  EpisodeProgress,
  IPCErrorCode,
} from '@common/ipc-types'

function createEpisodeError(message: string, code: IPCErrorCode): Error {
  const err = new Error(message)
  ;(err as Error & { code: IPCErrorCode }).code = code
  return err
}

function getEpisodeDataPath(episodeNumber: number): string {
  if (app.isPackaged) {
    return join(process.resourcesPath, 'data', 'episodes', `episode${episodeNumber}.json`)
  }
  return join(
    app.getAppPath(),
    'src',
    'renderer',
    'data',
    'episodes',
    `episode${episodeNumber}.json`,
  )
}

/** episode:load ハンドラ */
export async function handleEpisodeLoad(req: EpisodeLoadRequest): Promise<EpisodeData> {
  if (req.episodeNumber < 1 || req.episodeNumber > 5) {
    throw createEpisodeError(`Episode ${req.episodeNumber} not found`, 'EPISODE_NOT_FOUND')
  }

  const filePath = getEpisodeDataPath(req.episodeNumber)

  try {
    const raw = await fs.readFile(filePath, 'utf-8')
    const data: EpisodeData = JSON.parse(raw)
    return data
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
      throw createEpisodeError(
        `Episode ${req.episodeNumber} data file not found`,
        'EPISODE_NOT_FOUND',
      )
    }
    throw createEpisodeError(
      `Failed to load episode ${req.episodeNumber}: ${(err as Error).message}`,
      'EPISODE_NOT_FOUND',
    )
  }
}

/** episode:progress ハンドラ（スタブ: ダミーデータ返却。本実装は M2 で行う） */
export async function handleEpisodeProgress(req: EpisodeProgressRequest): Promise<EpisodeProgress> {
  if (req.episodeNumber < 1 || req.episodeNumber > 5) {
    throw createEpisodeError(`Episode ${req.episodeNumber} not found`, 'EPISODE_NOT_FOUND')
  }

  return {
    episodeNumber: req.episodeNumber,
    phase: req.progress?.phase ?? 1,
    subPhase: req.progress?.subPhase ?? null,
    completedAt: req.progress?.completedAt,
  }
}
