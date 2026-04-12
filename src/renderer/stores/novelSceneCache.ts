import type { SceneData } from '@common/types/novel'

/** loadScript で読み込んだシーンを保持するキャッシュ（セーブ非対象） */
let loadedScenes: SceneData[] = []

export function setLoadedScenes(scenes: SceneData[]): void {
  loadedScenes = scenes
}

export function findScene(sceneId: string): SceneData | undefined {
  return loadedScenes.find((s) => s.id === sceneId)
}

export function resetLoadedScenes(): void {
  loadedScenes = []
}
