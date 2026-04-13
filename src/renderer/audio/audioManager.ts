/**
 * 音声再生マネージャー（シングルトン）
 *
 * MVPでは実際の音声再生はスタブ（console.debug）。
 * アセット追加時にAudioContextベースの再生に切り替える。
 */

import { SE_DEFINITIONS, type SeEventId } from '@renderer/audio/seDefinitions'

export interface PlaySEOptions {
  /** 音量（0〜1.0）。指定しない場合はSE定義のdefaultVolumeを使用 */
  volume?: number
}

export interface PlayBGMOptions {
  /** 音量（0〜1.0） */
  volume?: number
  /** ループ再生するか */
  loop?: boolean
}

class AudioManagerImpl {
  private _masterVolume = 0.8
  private _isMuted = false

  /** マスター音量を取得（0〜1.0） */
  get masterVolume(): number {
    return this._masterVolume
  }

  /** ミュート状態を取得 */
  get isMuted(): boolean {
    return this._isMuted
  }

  /**
   * マスター音量を設定する
   * @param volume 0〜1.0 の範囲。範囲外はクランプされる
   */
  setMasterVolume(volume: number): void {
    this._masterVolume = Math.max(0, Math.min(1, volume))
  }

  /** ミュート状態を切り替える */
  toggleMute(): void {
    this._isMuted = !this._isMuted
  }

  /**
   * SE を再生する（MVPではconsole.debugのみ）
   *
   * アセットが未登録（filePath === null）の場合はエラーにならず、
   * console.debug で通知するのみ。
   */
  playSE(seId: SeEventId, options?: PlaySEOptions): void {
    const definition = SE_DEFINITIONS[seId]
    if (!definition) {
      console.debug(`[AudioManager] 未定義のSE: ${seId}`)
      return
    }

    if (this._isMuted) return

    if (definition.filePath === null) {
      console.debug(`[AudioManager] SE再生（スタブ）: ${seId}`)
      return
    }

    const volume = (options?.volume ?? definition.defaultVolume) * this._masterVolume
    console.debug(`[AudioManager] SE再生: ${seId}, volume=${volume.toFixed(2)}`)
  }

  /**
   * BGM を再生する（MVPではスタブ）
   */
  playBGM(bgmId: string, options?: PlayBGMOptions): void {
    if (this._isMuted) return

    console.debug(
      `[AudioManager] BGM再生（スタブ）: ${bgmId}, volume=${options?.volume ?? 1.0}, loop=${options?.loop ?? true}`,
    )
  }

  /**
   * BGM を停止する（MVPではスタブ）
   * @param _fadeOutMs フェードアウト時間（ms）。MVPでは無視
   */
  stopBGM(fadeOutMs?: number): void {
    console.debug(`[AudioManager] BGM停止（スタブ）, fadeOut=${fadeOutMs ?? 0}ms`)
  }
}

/** AudioManager シングルトンインスタンス */
export const audioManager = new AudioManagerImpl()
