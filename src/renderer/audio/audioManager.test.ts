import { describe, it, expect, beforeEach, vi } from 'vitest'
import { audioManager } from './audioManager'
import { SE_EVENTS } from './seDefinitions'

describe('AudioManager', () => {
  beforeEach(() => {
    // 各テスト前にデフォルト状態にリセット
    audioManager.setMasterVolume(0.8)
    if (audioManager.isMuted) audioManager.toggleMute()
    vi.restoreAllMocks()
  })

  describe('setMasterVolume', () => {
    it('0〜1.0の範囲で音量を設定できる', () => {
      audioManager.setMasterVolume(0.5)
      expect(audioManager.masterVolume).toBe(0.5)
    })

    it('1.0を超える値は1.0にクランプされる', () => {
      audioManager.setMasterVolume(1.5)
      expect(audioManager.masterVolume).toBe(1)
    })

    it('0未満の値は0にクランプされる', () => {
      audioManager.setMasterVolume(-0.5)
      expect(audioManager.masterVolume).toBe(0)
    })

    it('0を設定できる', () => {
      audioManager.setMasterVolume(0)
      expect(audioManager.masterVolume).toBe(0)
    })

    it('1.0を設定できる', () => {
      audioManager.setMasterVolume(1)
      expect(audioManager.masterVolume).toBe(1)
    })
  })

  describe('toggleMute', () => {
    it('ミュートを切り替えられる', () => {
      expect(audioManager.isMuted).toBe(false)
      audioManager.toggleMute()
      expect(audioManager.isMuted).toBe(true)
      audioManager.toggleMute()
      expect(audioManager.isMuted).toBe(false)
    })
  })

  describe('playSE', () => {
    it('アセット未登録時にエラーを投げない', () => {
      expect(() => {
        audioManager.playSE(SE_EVENTS.SEARCH_EXECUTE)
      }).not.toThrow()
    })

    it('未定義のSE IDでもエラーを投げない', () => {
      expect(() => {
        audioManager.playSE('NONEXISTENT_SE' as never)
      }).not.toThrow()
    })

    it('アセット未登録時にconsole.debugが呼ばれる', () => {
      const debugSpy = vi.spyOn(console, 'debug').mockImplementation(() => {})
      audioManager.playSE(SE_EVENTS.BUTTON_CLICK)
      expect(debugSpy).toHaveBeenCalledWith(expect.stringContaining('スタブ'))
    })

    it('ミュート中はconsole.debugが呼ばれない', () => {
      const debugSpy = vi.spyOn(console, 'debug').mockImplementation(() => {})
      audioManager.toggleMute()
      audioManager.playSE(SE_EVENTS.BUTTON_CLICK)
      expect(debugSpy).not.toHaveBeenCalled()
    })
  })

  describe('playBGM', () => {
    it('スタブ呼び出しでエラーを投げない', () => {
      expect(() => {
        audioManager.playBGM('BGM-01', { volume: 0.5, loop: true })
      }).not.toThrow()
    })

    it('ミュート中はconsole.debugが呼ばれない', () => {
      const debugSpy = vi.spyOn(console, 'debug').mockImplementation(() => {})
      audioManager.toggleMute()
      audioManager.playBGM('BGM-01')
      expect(debugSpy).not.toHaveBeenCalled()
    })
  })

  describe('stopBGM', () => {
    it('スタブ呼び出しでエラーを投げない', () => {
      expect(() => {
        audioManager.stopBGM(500)
      }).not.toThrow()
    })
  })
})
