import { describe, it, expect, beforeEach } from 'vitest'
import { useGameStore, _resetLoadedScenes } from './gameStore'
import type { FactCard, ComparisonDefinition } from '@common/game-types'

function makeFactCard(overrides: Partial<FactCard> = {}): FactCard {
  return {
    id: 'fc-1',
    category: 'quote',
    value: 'テスト値',
    sourceRecordId: 'R-TM1-01',
    sourceField: 'designatedGoods',
    position: { x: 0, y: 0 },
    isSelected: false,
    ...overrides,
  }
}

const testComparisonDef: ComparisonDefinition = {
  id: 'cd-test',
  leftSourceLabel: 'R-TM1-01 指定商品',
  rightSourceLabel: '父の店の品揃え',
  rows: [
    { id: 'row-1', fieldLabel: '和生菓子', valueA: '○', valueB: '○', correctAnswer: 'match' },
    { id: 'row-2', fieldLabel: '煎餅', valueA: '○', valueB: 'なし', correctAnswer: 'unknown' },
    { id: 'row-3', fieldLabel: '羊羹', valueA: '○', valueB: '○', correctAnswer: 'match' },
  ],
  resultCardTexts: ['テスト結果'],
}

describe('gameStore 照合アクション', () => {
  beforeEach(() => {
    _resetLoadedScenes()
    useGameStore.setState(useGameStore.getInitialState(), true)
  })

  describe('startCrossReference', () => {
    it('照合セッションを開始しactiveSessionに格納する', () => {
      const sourceA = makeFactCard({ id: 'fc-a', sourceRecordId: 'R-TM1-01' })
      const sourceB = makeFactCard({ id: 'fc-b', sourceRecordId: 'testimony-father' })

      useGameStore.getState().startCrossReference(sourceA, sourceB, testComparisonDef)

      const { crossReference } = useGameStore.getState()
      expect(crossReference.activeSession).not.toBeNull()
      expect(crossReference.activeSession!.mode).toBe('text')
      expect(crossReference.activeSession!.leftRecordId).toBe('R-TM1-01')
      expect(crossReference.activeSession!.rightRecordId).toBe('testimony-father')
      expect(crossReference.activeSession!.rows).toHaveLength(3)
    })

    it('対比行のjudgmentがnullで初期化される', () => {
      const sourceA = makeFactCard()
      const sourceB = makeFactCard({ sourceRecordId: 'testimony' })

      useGameStore.getState().startCrossReference(sourceA, sourceB, testComparisonDef)

      const rows = useGameStore.getState().crossReference.activeSession!.rows
      rows.forEach((row) => {
        expect(row.judgment).toBeNull()
      })
    })
  })

  describe('setRowJudgment', () => {
    beforeEach(() => {
      const sourceA = makeFactCard({ sourceRecordId: 'R-TM1-01' })
      const sourceB = makeFactCard({ sourceRecordId: 'testimony' })
      useGameStore.getState().startCrossReference(sourceA, sourceB, testComparisonDef)
    })

    it('行の判定を記録する（match → ○）', () => {
      useGameStore.getState().setRowJudgment('和生菓子', 'match')

      const rows = useGameStore.getState().crossReference.activeSession!.rows
      const targetRow = rows.find((r) => r.fieldName === '和生菓子')
      expect(targetRow!.judgment).toBe('○')
    })

    it('行の判定を記録する（mismatch → ×）', () => {
      useGameStore.getState().setRowJudgment('煎餅', 'mismatch')

      const rows = useGameStore.getState().crossReference.activeSession!.rows
      const targetRow = rows.find((r) => r.fieldName === '煎餅')
      expect(targetRow!.judgment).toBe('×')
    })

    it('行の判定を記録する（unknown → △）', () => {
      useGameStore.getState().setRowJudgment('煎餅', 'unknown')

      const rows = useGameStore.getState().crossReference.activeSession!.rows
      const targetRow = rows.find((r) => r.fieldName === '煎餅')
      expect(targetRow!.judgment).toBe('△')
    })

    it('activeSessionがnullの場合は何もしない', () => {
      useGameStore.getState().closeCrossReference()
      useGameStore.getState().setRowJudgment('和生菓子', 'match')
      expect(useGameStore.getState().crossReference.activeSession).toBeNull()
    })
  })

  describe('completeCrossReference', () => {
    beforeEach(() => {
      const sourceA = makeFactCard({ sourceRecordId: 'R-TM1-01' })
      const sourceB = makeFactCard({ sourceRecordId: 'testimony' })
      useGameStore.getState().startCrossReference(sourceA, sourceB, testComparisonDef)

      // 全行を判定
      useGameStore.getState().setRowJudgment('和生菓子', 'match')
      useGameStore.getState().setRowJudgment('煎餅', 'unknown')
      useGameStore.getState().setRowJudgment('羊羹', 'match')
    })

    it('結果カードを生成しcompletedResultsに追加する', () => {
      useGameStore.getState().completeCrossReference('result-1')

      const { crossReference } = useGameStore.getState()
      expect(crossReference.activeSession).toBeNull()
      expect(crossReference.completedResults).toHaveLength(1)
      expect(crossReference.completedResults[0].id).toBe('result-1')
      expect(crossReference.completedResults[0].summary).toBe('○2 / ×0 / △1')
    })

    it('activeSessionがnullの場合は何もしない', () => {
      useGameStore.getState().closeCrossReference()
      useGameStore.getState().completeCrossReference('result-1')

      expect(useGameStore.getState().crossReference.completedResults).toEqual([])
    })
  })

  describe('closeCrossReference', () => {
    it('activeSessionをnullにリセットする', () => {
      const sourceA = makeFactCard()
      const sourceB = makeFactCard({ sourceRecordId: 'testimony' })
      useGameStore.getState().startCrossReference(sourceA, sourceB, testComparisonDef)

      useGameStore.getState().closeCrossReference()

      expect(useGameStore.getState().crossReference.activeSession).toBeNull()
    })

    it('completedResultsは維持する', () => {
      const sourceA = makeFactCard({ sourceRecordId: 'R-TM1-01' })
      const sourceB = makeFactCard({ sourceRecordId: 'testimony' })
      useGameStore.getState().startCrossReference(sourceA, sourceB, testComparisonDef)
      useGameStore.getState().setRowJudgment('和生菓子', 'match')
      useGameStore.getState().setRowJudgment('煎餅', 'unknown')
      useGameStore.getState().setRowJudgment('羊羹', 'match')
      useGameStore.getState().completeCrossReference('result-1')

      // 新しいセッションを開始して閉じる
      useGameStore.getState().startCrossReference(sourceA, sourceB, testComparisonDef)
      useGameStore.getState().closeCrossReference()

      expect(useGameStore.getState().crossReference.completedResults).toHaveLength(1)
    })
  })
})
