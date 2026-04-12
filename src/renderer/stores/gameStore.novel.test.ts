import { describe, it, expect, beforeEach } from 'vitest'
import { useGameStore, _resetLoadedScenes } from './gameStore'
import type { EpisodeScript } from '@common/ipc-types'
import type { SceneData } from '@common/types/novel'

describe('gameStore ノベルアクション', () => {
  beforeEach(() => {
    _resetLoadedScenes()
    useGameStore.setState(useGameStore.getInitialState(), true)
  })

  describe('loadScript', () => {
    const testScript: EpisodeScript = {
      scenes: [
        {
          id: 'scene-1',
          lines: [
            { speaker: 'パテ太郎', text: 'こんにちは' },
            { speaker: '依頼人', text: 'お願いします' },
          ],
          nextSceneId: 'scene-2',
        },
        {
          id: 'scene-2',
          lines: [{ speaker: 'パテ太郎', text: '了解しました' }],
        },
      ],
      startingSceneId: 'scene-1',
      phaseTransitionTriggers: { toPhase2: 'scene-2', toEnding: 'scene-2' },
    }

    it('currentSceneId が startingSceneId に設定される', () => {
      useGameStore.getState().loadScript(testScript)

      const { novel } = useGameStore.getState()
      expect(novel.currentSceneId).toBe('scene-1')
      expect(novel.currentLineIndex).toBe(0)
      expect(novel.isAutoMode).toBe(false)
      expect(novel.dialogueHistory).toEqual([])
    })
  })

  describe('advanceLine', () => {
    const scenes: SceneData[] = [
      {
        id: 'scene-a',
        lines: [
          { speaker: 'パテ太郎', text: '最初の行' },
          { speaker: '依頼人', text: '2行目' },
          { speaker: 'パテ太郎', text: '3行目' },
        ],
        nextSceneId: 'scene-b',
      },
      {
        id: 'scene-b',
        lines: [{ speaker: 'パテ太郎', text: 'シーンBの行' }],
      },
    ]

    const script: EpisodeScript = {
      scenes,
      startingSceneId: 'scene-a',
      phaseTransitionTriggers: { toPhase2: 'scene-b', toEnding: 'scene-b' },
    }

    beforeEach(() => {
      useGameStore.getState().loadScript(script)
    })

    it('シーン内の行が順次進む', () => {
      useGameStore.getState().advanceLine()

      const { novel } = useGameStore.getState()
      expect(novel.currentSceneId).toBe('scene-a')
      expect(novel.currentLineIndex).toBe(1)
    })

    it('advanceLine で dialogueHistory に進んだ行が追加される', () => {
      useGameStore.getState().advanceLine()

      const { novel } = useGameStore.getState()
      expect(novel.dialogueHistory).toHaveLength(1)
      expect(novel.dialogueHistory[0]).toEqual({
        speaker: 'パテ太郎',
        text: '最初の行',
      })
    })

    it('最終行を超えた場合に次シーンへ遷移する', () => {
      useGameStore.getState().advanceLine() // 0→1
      useGameStore.getState().advanceLine() // 1→2
      useGameStore.getState().advanceLine() // 2→scene-b

      const { novel } = useGameStore.getState()
      expect(novel.currentSceneId).toBe('scene-b')
      expect(novel.currentLineIndex).toBe(0)
      expect(novel.dialogueHistory).toHaveLength(3)
    })

    it('次シーンがない場合はcurrentSceneIdが変わらない', () => {
      useGameStore.getState().advanceLine()
      useGameStore.getState().advanceLine()
      useGameStore.getState().advanceLine()

      useGameStore.getState().advanceLine()

      const { novel } = useGameStore.getState()
      expect(novel.currentSceneId).toBe('scene-b')
    })

    it('currentSceneId が null の場合は何もしない', () => {
      _resetLoadedScenes()
      useGameStore.setState(useGameStore.getInitialState(), true)

      useGameStore.getState().advanceLine()

      expect(useGameStore.getState().novel.currentSceneId).toBeNull()
      expect(useGameStore.getState().novel.currentLineIndex).toBe(0)
    })
  })

  describe('selectChoice', () => {
    const scenes: SceneData[] = [
      {
        id: 'choice-scene',
        lines: [{ speaker: 'パテ太郎', text: '選んでください' }],
        choices: [
          { id: 'choice-a', label: '選択肢A', nextSceneId: 'result-a' },
          { id: 'choice-b', label: '選択肢B', nextSceneId: 'result-b', isSpecial: true },
        ],
      },
      {
        id: 'result-a',
        lines: [{ speaker: 'パテ太郎', text: 'Aを選びました' }],
      },
      {
        id: 'result-b',
        lines: [{ speaker: 'パテ太郎', text: 'Bを選びました' }],
      },
    ]

    const script: EpisodeScript = {
      scenes,
      startingSceneId: 'choice-scene',
      phaseTransitionTriggers: { toPhase2: 'result-a', toEnding: 'result-b' },
    }

    beforeEach(() => {
      useGameStore.getState().loadScript(script)
    })

    it('指定された nextSceneId に遷移する', () => {
      useGameStore.getState().selectChoice('choice-a')

      const { novel } = useGameStore.getState()
      expect(novel.currentSceneId).toBe('result-a')
      expect(novel.currentLineIndex).toBe(0)
    })

    it('別の選択肢を選ぶと対応するシーンに遷移する', () => {
      useGameStore.getState().selectChoice('choice-b')

      const { novel } = useGameStore.getState()
      expect(novel.currentSceneId).toBe('result-b')
      expect(novel.currentLineIndex).toBe(0)
    })

    it('存在しないchoiceIdの場合は何もしない', () => {
      useGameStore.getState().selectChoice('nonexistent')

      const { novel } = useGameStore.getState()
      expect(novel.currentSceneId).toBe('choice-scene')
    })
  })

  describe('setAutoMode', () => {
    it('オートモードをONにできる', () => {
      useGameStore.getState().setAutoMode(true)
      expect(useGameStore.getState().novel.isAutoMode).toBe(true)
    })

    it('オートモードをOFFにできる', () => {
      useGameStore.getState().setAutoMode(true)
      useGameStore.getState().setAutoMode(false)
      expect(useGameStore.getState().novel.isAutoMode).toBe(false)
    })
  })
})
