import type {
  EpisodeLoadRequest,
  EpisodeData,
  EpisodeProgressRequest,
  EpisodeProgress,
  IPCErrorCode,
} from '@common/ipc-types'

/** episode:load ハンドラ（スタブ: ダミーデータ返却。本実装は M1/M2 で行う） */
export async function handleEpisodeLoad(req: EpisodeLoadRequest): Promise<EpisodeData> {
  if (req.episodeNumber < 1 || req.episodeNumber > 5) {
    const err = new Error(`Episode ${req.episodeNumber} not found`)
    ;(err as Error & { code: IPCErrorCode }).code = 'EPISODE_NOT_FOUND'
    throw err
  }

  return {
    episodeNumber: req.episodeNumber,
    title: `Episode ${req.episodeNumber}`,
    records: [],
    script: { scenes: [] },
    searchHints: [],
  }
}

/** episode:progress ハンドラ（スタブ: ダミーデータ返却。本実装は M1/M2 で行う） */
export async function handleEpisodeProgress(req: EpisodeProgressRequest): Promise<EpisodeProgress> {
  if (req.episodeNumber < 1 || req.episodeNumber > 5) {
    const err = new Error(`Episode ${req.episodeNumber} not found`)
    ;(err as Error & { code: IPCErrorCode }).code = 'EPISODE_NOT_FOUND'
    throw err
  }

  return {
    episodeNumber: req.episodeNumber,
    phase: req.progress?.phase ?? 1,
    subPhase: req.progress?.subPhase ?? null,
    completedAt: req.progress?.completedAt,
  }
}
