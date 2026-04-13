import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { useGameStore, _resetLoadedScenes } from './gameStore'
import type { PhaseState } from '@common/game-types'

describe('gameStore', () => {
  beforeEach(() => {
    _resetLoadedScenes()
    useGameStore.setState(useGameStore.getInitialState(), true)
  })

  describe('初期状態', () => {
    it('phase が phase:1, subPhase:null で初期化される', () => {
      const { phase } = useGameStore.getState()
      expect(phase.phase).toBe(1)
      expect(phase.subPhase).toBeNull()
      expect(phase.isPlayerControlActive).toBe(true)
      expect(phase.currentEpisode).toBe(1)
      expect(phase.playerChoice).toBeNull()
    })

    it('progress が空配列・ゼロ値で初期化される', () => {
      const { progress } = useGameStore.getState()
      expect(progress.discoveredRecordIds).toEqual([])
      expect(progress.viewedRecordIds).toEqual([])
      expect(progress.viewedForeshadowingIds).toEqual([])
      expect(progress.autonomousStepsCompleted).toBe(0)
      expect(progress.playTimeSeconds).toBe(0)
    })

    it('investigationBoard が空配列で初期化される', () => {
      const { investigationBoard } = useGameStore.getState()
      expect(investigationBoard.factCards).toEqual([])
      expect(investigationBoard.connections).toEqual([])
      expect(investigationBoard.isReadOnly).toBe(false)
      expect(investigationBoard.isCollapsed).toBe(false)
      expect(investigationBoard.canvasScrollPosition).toEqual({ x: 0, y: 0 })
    })

    it('hypotheses が空配列で初期化される', () => {
      const { hypotheses } = useGameStore.getState()
      expect(hypotheses.hypotheses).toEqual([])
      expect(hypotheses.eliminatedStack).toEqual([])
    })

    it('crossReference が null/空配列で初期化される', () => {
      const { crossReference } = useGameStore.getState()
      expect(crossReference.activeSession).toBeNull()
      expect(crossReference.completedResults).toEqual([])
    })

    it('activeRebuttal が null で初期化される', () => {
      expect(useGameStore.getState().activeRebuttal).toBeNull()
    })

    it('evaluation が null で初期化される', () => {
      expect(useGameStore.getState().evaluation).toBeNull()
    })

    it('hintMode が partner で初期化される', () => {
      expect(useGameStore.getState().hintMode).toBe('partner')
    })

    it('sessionStartTime が null で初期化される', () => {
      expect(useGameStore.getState().sessionStartTime).toBeNull()
    })

    it('novel が null/0/false/空配列で初期化される', () => {
      const { novel } = useGameStore.getState()
      expect(novel.currentSceneId).toBeNull()
      expect(novel.currentLineIndex).toBe(0)
      expect(novel.isAutoMode).toBe(false)
      expect(novel.dialogueHistory).toEqual([])
    })
  })

  describe('setPhase', () => {
    it('フェーズを更新できる', () => {
      const newPhase: PhaseState = {
        phase: 2,
        subPhase: null,
        isPlayerControlActive: true,
        currentEpisode: 1,
        playerChoice: null,
      }

      useGameStore.getState().setPhase(newPhase)

      expect(useGameStore.getState().phase).toEqual(newPhase)
    })

    it('フェーズ3のサブフェーズを設定できる', () => {
      const newPhase: PhaseState = {
        phase: 3,
        subPhase: 'autonomous',
        isPlayerControlActive: false,
        currentEpisode: 5,
        playerChoice: 'refuse',
      }

      useGameStore.getState().setPhase(newPhase)

      const { phase } = useGameStore.getState()
      expect(phase.phase).toBe(3)
      expect(phase.subPhase).toBe('autonomous')
      expect(phase.isPlayerControlActive).toBe(false)
      expect(phase.playerChoice).toBe('refuse')
    })
  })

  describe('resetEpisode', () => {
    it('指定エピソードでゲーム状態をリセットできる', () => {
      // まず状態を変更
      useGameStore.getState().setPhase({
        phase: 3,
        subPhase: 'ending',
        isPlayerControlActive: true,
        currentEpisode: 1,
        playerChoice: null,
      })

      // エピソード3にリセット
      useGameStore.getState().resetEpisode(3)

      const state = useGameStore.getState()
      expect(state.phase.phase).toBe(1)
      expect(state.phase.subPhase).toBeNull()
      expect(state.phase.currentEpisode).toBe(3)
      expect(state.phase.isPlayerControlActive).toBe(true)
      expect(state.progress.discoveredRecordIds).toEqual([])
      expect(state.investigationBoard.factCards).toEqual([])
      expect(state.hypotheses.hypotheses).toEqual([])
      expect(state.crossReference.activeSession).toBeNull()
      expect(state.novel.currentSceneId).toBeNull()
      expect(state.novel.currentLineIndex).toBe(0)
      expect(state.novel.dialogueHistory).toEqual([])
      expect(state.activeRebuttal).toBeNull()
      expect(state.evaluation).toBeNull()
    })

    it('hintMode はリセットされない', () => {
      useGameStore.setState({ hintMode: 'solo' })
      useGameStore.getState().resetEpisode(2)
      // resetEpisode はhintModeを明示的にセットしないため、前の値が維持される
      expect(useGameStore.getState().hintMode).toBe('solo')
    })
  })

  describe('addFactCard', () => {
    const card = {
      id: 'card-1',
      category: 'quote' as const,
      value: '九十九屋',
      sourceRecordId: 'R-TM1-01',
      sourceField: 'markText',
      position: { x: 10.5, y: 20.7 },
      isSelected: false,
    }

    it('カードを追加できる', () => {
      const result = useGameStore.getState().addFactCard(card)
      expect(result.added).toBe(true)
      expect(useGameStore.getState().investigationBoard.factCards).toHaveLength(1)
    })

    it('座標が整数にスナップされる', () => {
      useGameStore.getState().addFactCard(card)
      const added = useGameStore.getState().investigationBoard.factCards[0]
      expect(added.position).toEqual({ x: 11, y: 21 })
    })

    it('重複カードは追加されない', () => {
      useGameStore.getState().addFactCard(card)
      const result = useGameStore.getState().addFactCard({ ...card, id: 'card-2' })
      expect(result.added).toBe(false)
      expect(result.reason).toBe('duplicate')
      expect(useGameStore.getState().investigationBoard.factCards).toHaveLength(1)
    })
  })

  describe('removeFactCard', () => {
    it('カードを削除できる', () => {
      const card = {
        id: 'card-1',
        category: 'quote' as const,
        value: 'test',
        sourceRecordId: 'R-TM1-01',
        sourceField: 'markText',
        position: { x: 0, y: 0 },
        isSelected: false,
      }
      useGameStore.getState().addFactCard(card)
      useGameStore.getState().removeFactCard('card-1')
      expect(useGameStore.getState().investigationBoard.factCards).toHaveLength(0)
    })

    it('関連する接続線も連動削除される', () => {
      const cardA = {
        id: 'a',
        category: 'quote' as const,
        value: 'A',
        sourceRecordId: 'r1',
        sourceField: 'f1',
        position: { x: 0, y: 0 },
        isSelected: false,
      }
      const cardB = {
        id: 'b',
        category: 'person' as const,
        value: 'B',
        sourceRecordId: 'r2',
        sourceField: 'f2',
        position: { x: 100, y: 0 },
        isSelected: false,
      }
      useGameStore.getState().addFactCard(cardA)
      useGameStore.getState().addFactCard(cardB)
      useGameStore.getState().addConnection('a', 'b', 'link')

      expect(useGameStore.getState().investigationBoard.connections).toHaveLength(1)
      useGameStore.getState().removeFactCard('a')
      expect(useGameStore.getState().investigationBoard.connections).toHaveLength(0)
    })
  })

  describe('updateCardPosition', () => {
    it('カードの位置を更新する', () => {
      const card = {
        id: 'card-1',
        category: 'quote' as const,
        value: 'test',
        sourceRecordId: 'R-TM1-01',
        sourceField: 'markText',
        position: { x: 0, y: 0 },
        isSelected: false,
      }
      useGameStore.getState().addFactCard(card)
      useGameStore.getState().updateCardPosition('card-1', { x: 150.3, y: 200.7 })
      const updated = useGameStore.getState().investigationBoard.factCards[0]
      expect(updated.position).toEqual({ x: 150, y: 201 })
    })
  })

  describe('addConnection / removeConnection', () => {
    it('接続線を追加・削除できる', () => {
      const cardA = {
        id: 'a',
        category: 'quote' as const,
        value: 'A',
        sourceRecordId: 'r1',
        sourceField: 'f1',
        position: { x: 0, y: 0 },
        isSelected: false,
      }
      const cardB = {
        id: 'b',
        category: 'person' as const,
        value: 'B',
        sourceRecordId: 'r2',
        sourceField: 'f2',
        position: { x: 100, y: 0 },
        isSelected: false,
      }
      useGameStore.getState().addFactCard(cardA)
      useGameStore.getState().addFactCard(cardB)

      useGameStore.getState().addConnection('a', 'b', '関連')
      const conns = useGameStore.getState().investigationBoard.connections
      expect(conns).toHaveLength(1)
      expect(conns[0].label).toBe('関連')

      useGameStore.getState().removeConnection(conns[0].id)
      expect(useGameStore.getState().investigationBoard.connections).toHaveLength(0)
    })

    it('同一ペアの重複接続線は追加されない', () => {
      const cardA = {
        id: 'a',
        category: 'quote' as const,
        value: 'A',
        sourceRecordId: 'r1',
        sourceField: 'f1',
        position: { x: 0, y: 0 },
        isSelected: false,
      }
      const cardB = {
        id: 'b',
        category: 'person' as const,
        value: 'B',
        sourceRecordId: 'r2',
        sourceField: 'f2',
        position: { x: 100, y: 0 },
        isSelected: false,
      }
      useGameStore.getState().addFactCard(cardA)
      useGameStore.getState().addFactCard(cardB)

      useGameStore.getState().addConnection('a', 'b')
      useGameStore.getState().addConnection('a', 'b')
      useGameStore.getState().addConnection('b', 'a') // 逆向きも重複
      expect(useGameStore.getState().investigationBoard.connections).toHaveLength(1)
    })
  })

  describe('toggleBoardCollapse', () => {
    it('折りたたみ状態をトグルする', () => {
      expect(useGameStore.getState().investigationBoard.isCollapsed).toBe(false)
      useGameStore.getState().toggleBoardCollapse()
      expect(useGameStore.getState().investigationBoard.isCollapsed).toBe(true)
      useGameStore.getState().toggleBoardCollapse()
      expect(useGameStore.getState().investigationBoard.isCollapsed).toBe(false)
    })
  })

  describe('initializeHypotheses', () => {
    const hypotheses = [
      {
        id: 'h-1',
        episodeId: 1,
        text: '自分の店のための手続き',
        status: 'candidate' as const,
      },
      {
        id: 'h-2',
        episodeId: 1,
        text: '計画的な乗っ取り',
        status: 'candidate' as const,
      },
      {
        id: 'h-3',
        episodeId: 1,
        text: '暖簾分け',
        status: 'locked' as const,
        unlockCondition: { requiredEvidenceIds: ['ev-gap'] },
      },
    ]

    it('仮説カード配列を初期化できる', () => {
      useGameStore.getState().initializeHypotheses(hypotheses)
      const state = useGameStore.getState().hypotheses
      expect(state.hypotheses).toHaveLength(3)
      expect(state.eliminatedStack).toEqual([])
      expect(state.isDisabled).toBe(false)
    })
  })

  describe('eliminateHypothesis', () => {
    const pairings = [
      { factCardRecordId: 'R-TM1-02', factCardField: 'goodsList', hypothesisId: 'h-1' },
    ]

    beforeEach(() => {
      useGameStore.getState().initializeHypotheses([
        { id: 'h-1', episodeId: 1, text: '仮説1', status: 'candidate' },
        { id: 'h-2', episodeId: 1, text: '仮説2', status: 'candidate' },
        { id: 'h-3', episodeId: 1, text: '仮説3', status: 'locked' },
      ])
      useGameStore.getState().addFactCard({
        id: 'fc-1',
        category: 'claim',
        value: '指定商品',
        sourceRecordId: 'R-TM1-02',
        sourceField: 'goodsList',
        position: { x: 0, y: 0 },
        isSelected: false,
      })
    })

    it('正しいペアリングで仮説を消去できる', () => {
      const result = useGameStore.getState().eliminateHypothesis('h-1', 'fc-1', pairings)
      expect(result.eliminated).toBe(true)

      const state = useGameStore.getState().hypotheses
      const h1 = state.hypotheses.find((h) => h.id === 'h-1')
      expect(h1?.status).toBe('eliminated')
      expect(h1?.eliminatedByCardId).toBe('fc-1')
      expect(state.eliminatedStack).toEqual(['h-1'])
    })

    it('誤ったペアリングでは消去されない', () => {
      const result = useGameStore.getState().eliminateHypothesis('h-2', 'fc-1', pairings)
      expect(result.eliminated).toBe(false)
      expect(result.reason).toBe('wrong_pairing')
    })

    it('存在しないカードIDでは消去されない', () => {
      const result = useGameStore.getState().eliminateHypothesis('h-1', 'nonexistent', pairings)
      expect(result.eliminated).toBe(false)
      expect(result.reason).toBe('card_not_found')
    })
  })

  describe('unlockHypothesis', () => {
    it('ロック仮説をcandidateに遷移できる', () => {
      useGameStore
        .getState()
        .initializeHypotheses([{ id: 'h-3', episodeId: 1, text: '暖簾分け', status: 'locked' }])
      useGameStore.getState().unlockHypothesis('h-3')
      const h3 = useGameStore.getState().hypotheses.hypotheses.find((h) => h.id === 'h-3')
      expect(h3?.status).toBe('candidate')
    })
  })

  describe('checkAndUnlockHypotheses', () => {
    it('条件充足した仮説のIDリストを返す', () => {
      useGameStore.getState().initializeHypotheses([
        {
          id: 'h-3',
          episodeId: 1,
          text: '暖簾分け',
          status: 'locked',
          unlockCondition: { requiredEvidenceIds: ['ev-gap'] },
        },
      ])
      const unlocked = useGameStore.getState().checkAndUnlockHypotheses(['ev-gap'])
      expect(unlocked).toEqual(['h-3'])
      const h3 = useGameStore.getState().hypotheses.hypotheses.find((h) => h.id === 'h-3')
      expect(h3?.status).toBe('candidate')
    })

    it('条件未充足の場合は空配列を返す', () => {
      useGameStore.getState().initializeHypotheses([
        {
          id: 'h-3',
          episodeId: 1,
          text: '暖簾分け',
          status: 'locked',
          unlockCondition: { requiredEvidenceIds: ['ev-gap'] },
        },
      ])
      const unlocked = useGameStore.getState().checkAndUnlockHypotheses(['ev-other'])
      expect(unlocked).toEqual([])
    })
  })

  describe('setHypothesesDisabled', () => {
    it('仮説パネルのdisabled状態を制御できる', () => {
      useGameStore.getState().setHypothesesDisabled(true)
      expect(useGameStore.getState().hypotheses.isDisabled).toBe(true)
      useGameStore.getState().setHypothesesDisabled(false)
      expect(useGameStore.getState().hypotheses.isDisabled).toBe(false)
    })
  })

  describe('startSession', () => {
    it('sessionStartTime に現在時刻を記録する', () => {
      const now = 1700000000000
      vi.spyOn(Date, 'now').mockReturnValue(now)

      useGameStore.getState().startSession()
      expect(useGameStore.getState().sessionStartTime).toBe(now)

      vi.restoreAllMocks()
    })
  })

  describe('pauseSession', () => {
    afterEach(() => {
      vi.restoreAllMocks()
    })

    it('経過時間を playTimeSeconds に加算し sessionStartTime をリセットする', () => {
      const startTime = 1700000000000
      const pauseTime = 1700000005000 // 5秒後
      vi.spyOn(Date, 'now').mockReturnValue(startTime)
      useGameStore.getState().startSession()

      vi.spyOn(Date, 'now').mockReturnValue(pauseTime)
      useGameStore.getState().pauseSession()

      const state = useGameStore.getState()
      expect(state.progress.playTimeSeconds).toBe(5)
      expect(state.sessionStartTime).toBeNull()
    })

    it('sessionStartTime が null の場合は何もしない', () => {
      useGameStore.getState().pauseSession()
      expect(useGameStore.getState().progress.playTimeSeconds).toBe(0)
      expect(useGameStore.getState().sessionStartTime).toBeNull()
    })

    it('既存のプレイ時間に加算される', () => {
      useGameStore.setState({
        progress: { ...useGameStore.getState().progress, playTimeSeconds: 100 },
      })

      const startTime = 1700000000000
      const pauseTime = 1700000010000 // 10秒後
      vi.spyOn(Date, 'now').mockReturnValue(startTime)
      useGameStore.getState().startSession()

      vi.spyOn(Date, 'now').mockReturnValue(pauseTime)
      useGameStore.getState().pauseSession()

      expect(useGameStore.getState().progress.playTimeSeconds).toBe(110)
    })
  })

  describe('resetEpisode のプレイ時間リセット', () => {
    it('sessionStartTime がリセットされる', () => {
      vi.spyOn(Date, 'now').mockReturnValue(1700000000000)
      useGameStore.getState().startSession()
      expect(useGameStore.getState().sessionStartTime).not.toBeNull()

      useGameStore.getState().resetEpisode(2)
      expect(useGameStore.getState().sessionStartTime).toBeNull()
      expect(useGameStore.getState().progress.playTimeSeconds).toBe(0)

      vi.restoreAllMocks()
    })
  })

  describe('getState / setState によるシリアライズ互換性', () => {
    it('getState() でプレーンオブジェクトを取得できる', () => {
      const state = useGameStore.getState()
      expect(typeof state.phase).toBe('object')
      expect(typeof state.progress).toBe('object')
    })

    it('setState() で状態を丸ごと復元できる', () => {
      const savedPhase: PhaseState = {
        phase: 2,
        subPhase: null,
        isPlayerControlActive: true,
        currentEpisode: 4,
        playerChoice: null,
      }

      useGameStore.setState({ phase: savedPhase })

      expect(useGameStore.getState().phase).toEqual(savedPhase)
    })
  })
})
