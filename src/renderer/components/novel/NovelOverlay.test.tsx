import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { NovelOverlay } from './NovelOverlay'
import { useGameStore, _resetLoadedScenes } from '@renderer/stores/gameStore'
import { setLoadedScenes } from '@renderer/stores/novelSceneCache'
import type { SceneData } from '@common/types/novel'

const testScenes: SceneData[] = [
  {
    id: 'scene-1',
    lines: [
      { speaker: 'パテ太郎', text: 'やあ、こんにちは！' },
      { speaker: '依頼人', text: 'お願いします。', emotion: 'worried' },
    ],
    nextSceneId: 'scene-2',
    choices: undefined,
  },
  {
    id: 'scene-2',
    lines: [{ speaker: 'パテ太郎', text: 'わかりました。' }],
    choices: [
      { id: 'c1', label: '調べる', nextSceneId: 'scene-3' },
      { id: 'c2', label: '帰る', nextSceneId: 'scene-end' },
    ],
  },
]

describe('NovelOverlay', () => {
  beforeEach(() => {
    _resetLoadedScenes()
    useGameStore.setState(useGameStore.getInitialState(), true)
  })

  it('currentSceneId === null のとき非表示', () => {
    const { container } = render(<NovelOverlay />)
    expect(container.firstChild).toBeNull()
  })

  it('currentSceneId が設定されていると表示される', () => {
    setLoadedScenes(testScenes)
    useGameStore.setState({
      novel: {
        currentSceneId: 'scene-1',
        currentLineIndex: 0,
        isAutoMode: false,
        dialogueHistory: [],
      },
    })

    render(<NovelOverlay />)

    expect(screen.getByText('パテ太郎')).toBeInTheDocument()
    expect(screen.getByText('やあ、こんにちは！')).toBeInTheDocument()
  })

  it('NovelControlsの4ボタンが表示される', () => {
    setLoadedScenes(testScenes)
    useGameStore.setState({
      novel: {
        currentSceneId: 'scene-1',
        currentLineIndex: 0,
        isAutoMode: false,
        dialogueHistory: [],
      },
    })

    render(<NovelOverlay />)

    expect(screen.getByText('送り')).toBeInTheDocument()
    expect(screen.getByText('オート')).toBeInTheDocument()
    expect(screen.getByText('スキップ')).toBeInTheDocument()
    expect(screen.getByText('バックログ')).toBeInTheDocument()
  })
})
