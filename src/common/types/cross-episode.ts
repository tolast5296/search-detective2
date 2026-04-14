import type { BaseRecord } from './records'

/** 暗の誘導（D-xx）検索経路定義（cross_episode_records.md §2） */
export interface SearchPathway {
  pathwayId: string
  keywords: string[]
  targetRecordIds: string[]
  note?: string
}

/** 横断レコードコレクション（cross_episode_records.md） */
export interface CrossEpisodeRecordCollection {
  version: 1
  description: string
  records: BaseRecord[]
  searchPathways: SearchPathway[]
}
