import { describe, it, expect } from 'vitest'
import {
  buildComparisonRows,
  evaluateRowJudgment,
  detectTextDifferences,
  shouldShowDiffHighlight,
  generateResultCard,
  isAllRowsJudged,
} from './crossReference'
import type {
  FactCard,
  ComparisonDefinition,
  ComparisonRow,
  CrossReferenceSession,
  RowJudgment,
  ComparisonAnswer,
} from '@common/game-types'

// テスト用ヘルパー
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

function makeComparisonDef(overrides: Partial<ComparisonDefinition> = {}): ComparisonDefinition {
  return {
    id: 'cd-1',
    leftSourceLabel: 'R-TM1-01 指定商品',
    rightSourceLabel: '父の店の品揃え',
    rows: [
      { id: 'row-1', fieldLabel: '和生菓子', valueA: '○', valueB: '○', correctAnswer: 'match' },
      {
        id: 'row-2',
        fieldLabel: '煎餅',
        valueA: '○',
        valueB: 'なし（過去の品揃え）',
        correctAnswer: 'unknown',
      },
      { id: 'row-3', fieldLabel: '羊羹', valueA: '○', valueB: '○', correctAnswer: 'match' },
    ],
    resultCardTexts: ['父の仕事を一つ残らず残したかった'],
    ...overrides,
  }
}

describe('buildComparisonRows', () => {
  it('ComparisonDefinitionからComparisonRow配列を正しく構築する', () => {
    const sourceA = makeFactCard({ sourceRecordId: 'R-TM1-01' })
    const sourceB = makeFactCard({ sourceRecordId: 'testimony-father' })
    const def = makeComparisonDef()

    const rows = buildComparisonRows(sourceA, sourceB, def)

    expect(rows).toHaveLength(3)
    expect(rows[0]).toEqual({
      id: 'row-1',
      fieldLabel: '和生菓子',
      valueA: '○',
      valueB: '○',
      correctAnswer: 'match',
    })
    expect(rows[1]).toEqual({
      id: 'row-2',
      fieldLabel: '煎餅',
      valueA: '○',
      valueB: 'なし（過去の品揃え）',
      correctAnswer: 'unknown',
    })
  })

  it('元のComparisonDefinitionを変更しない', () => {
    const def = makeComparisonDef()
    const originalRows = [...def.rows]
    buildComparisonRows(makeFactCard(), makeFactCard(), def)
    expect(def.rows).toEqual(originalRows)
  })
})

describe('evaluateRowJudgment', () => {
  const row: ComparisonRow = {
    id: 'row-1',
    fieldLabel: '和生菓子',
    valueA: '○',
    valueB: '○',
    correctAnswer: 'match',
  }

  it('正答の場合 correct: true を返す', () => {
    const result = evaluateRowJudgment(row, 'match', 'match', 0)
    expect(result.correct).toBe(true)
    expect(result.consecutiveErrors).toBe(0)
  })

  it('誤答の場合 correct: false を返す', () => {
    const result = evaluateRowJudgment(row, 'mismatch', 'match', 0)
    expect(result.correct).toBe(false)
    expect(result.consecutiveErrors).toBe(1)
  })

  it('連続誤答でconsecutiveErrorsがインクリメントされる', () => {
    const result = evaluateRowJudgment(row, 'unknown', 'match', 1)
    expect(result.correct).toBe(false)
    expect(result.consecutiveErrors).toBe(2)
  })

  it('正答時にconsecutiveErrorsがリセットされる', () => {
    const result = evaluateRowJudgment(row, 'match', 'match', 3)
    expect(result.correct).toBe(true)
    expect(result.consecutiveErrors).toBe(0)
  })
})

describe('detectTextDifferences', () => {
  it('完全一致のテキストで差分なしを返す', () => {
    const segments = detectTextDifferences('羊羹', '羊羹')
    expect(segments).toEqual([{ text: '羊羹', isDifferent: false }])
  })

  it('完全不一致のテキストで差分ありを返す', () => {
    const segments = detectTextDifferences('煎餅', 'なし')
    expect(segments.length).toBeGreaterThan(0)
    expect(segments.some((s) => s.isDifferent)).toBe(true)
  })

  it('部分不一致で一致部分と差分部分を分離する', () => {
    const segments = detectTextDifferences('和菓子店', '和菓子屋')
    // 先頭3文字「和菓子」は一致、最後の1文字が不一致
    expect(segments[0]).toEqual({ text: '和菓子', isDifferent: false })
    expect(segments[1].isDifferent).toBe(true)
  })

  it('空文字列同士は差分なし', () => {
    const segments = detectTextDifferences('', '')
    expect(segments).toEqual([{ text: '', isDifferent: false }])
  })
})

describe('shouldShowDiffHighlight', () => {
  it('連続誤答0回でfalseを返す', () => {
    expect(shouldShowDiffHighlight(0)).toBe(false)
  })

  it('連続誤答1回でfalseを返す', () => {
    expect(shouldShowDiffHighlight(1)).toBe(false)
  })

  it('連続誤答2回でtrueを返す', () => {
    expect(shouldShowDiffHighlight(2)).toBe(true)
  })

  it('連続誤答3回でtrueを返す', () => {
    expect(shouldShowDiffHighlight(3)).toBe(true)
  })
})

describe('generateResultCard', () => {
  it('照合セッションと判定結果から結果カードを生成する', () => {
    const session: CrossReferenceSession = {
      mode: 'text',
      leftRecordId: 'R-TM1-01',
      rightRecordId: 'testimony-father',
      rows: [
        { fieldName: '和生菓子', leftValue: '○', rightValue: '○', judgment: '○' },
        { fieldName: '煎餅', leftValue: '○', rightValue: 'なし', judgment: '△' },
        { fieldName: '羊羹', leftValue: '○', rightValue: '○', judgment: '○' },
      ],
    }
    const judgments: RowJudgment[] = [
      { rowId: '0', judgment: 'match', isCorrect: true },
      { rowId: '1', judgment: 'unknown', isCorrect: true },
      { rowId: '2', judgment: 'match', isCorrect: true },
    ]

    const card = generateResultCard(session, judgments, 'result-1')

    expect(card.id).toBe('result-1')
    expect(card.sessionMode).toBe('text')
    expect(card.leftRecordId).toBe('R-TM1-01')
    expect(card.rightRecordId).toBe('testimony-father')
    expect(card.summary).toBe('○2 / ×0 / △1')
    expect(card.rows).toHaveLength(3)
    expect(card.rows[0].judgment).toBe('○')
    expect(card.rows[1].judgment).toBe('△')
  })
})

describe('isAllRowsJudged', () => {
  const rows: ComparisonRow[] = [
    { id: 'row-1', fieldLabel: '和生菓子', valueA: '○', valueB: '○', correctAnswer: 'match' },
    { id: 'row-2', fieldLabel: '煎餅', valueA: '○', valueB: 'なし', correctAnswer: 'unknown' },
  ]

  it('全行判定済みでtrueを返す', () => {
    const judgments = new Map<string, ComparisonAnswer>([
      ['row-1', 'match'],
      ['row-2', 'unknown'],
    ])
    expect(isAllRowsJudged(rows, judgments)).toBe(true)
  })

  it('未判定行があるとfalseを返す', () => {
    const judgments = new Map<string, ComparisonAnswer>([['row-1', 'match']])
    expect(isAllRowsJudged(rows, judgments)).toBe(false)
  })

  it('空の判定Mapでfalseを返す', () => {
    const judgments = new Map<string, ComparisonAnswer>()
    expect(isAllRowsJudged(rows, judgments)).toBe(false)
  })

  it('空の行配列でfalseを返す', () => {
    const judgments = new Map<string, ComparisonAnswer>()
    expect(isAllRowsJudged([], judgments)).toBe(false)
  })
})

describe('第1話テキスト対比（ep1_records.md §4.2）', () => {
  const ep1TextComparisonDef: ComparisonDefinition = {
    id: 'ep1-text-comparison',
    leftSourceLabel: 'R-TM1-01 指定商品',
    rightSourceLabel: '父の店の品揃え',
    rows: [
      { id: 'ep1-r1', fieldLabel: '和生菓子', valueA: '○', valueB: '○', correctAnswer: 'match' },
      {
        id: 'ep1-r2',
        fieldLabel: '半生菓子・干菓子',
        valueA: '○',
        valueB: '○',
        correctAnswer: 'match',
      },
      {
        id: 'ep1-r3',
        fieldLabel: '餅菓子・まんじゅう・大福餅',
        valueA: '○',
        valueB: '○',
        correctAnswer: 'match',
      },
      { id: 'ep1-r4', fieldLabel: '羊羹', valueA: '○', valueB: '○', correctAnswer: 'match' },
      {
        id: 'ep1-r5',
        fieldLabel: '煎餅',
        valueA: '○',
        valueB: 'なし（過去の品揃え）',
        correctAnswer: 'unknown',
      },
    ],
    resultCardTexts: ['父の仕事を一つ残らず残したかった', '記憶の中の品揃え'],
  }

  it('第1話の対比行が正しく構築される', () => {
    const sourceA = makeFactCard({ sourceRecordId: 'R-TM1-01' })
    const sourceB = makeFactCard({ sourceRecordId: 'testimony-showcase' })
    const rows = buildComparisonRows(sourceA, sourceB, ep1TextComparisonDef)

    expect(rows).toHaveLength(5)
    expect(rows[4].fieldLabel).toBe('煎餅')
    expect(rows[4].correctAnswer).toBe('unknown')
  })

  it('第1話の照合フロー全体を再現する', () => {
    const sourceA = makeFactCard({ sourceRecordId: 'R-TM1-01' })
    const sourceB = makeFactCard({ sourceRecordId: 'testimony-showcase' })
    const rows = buildComparisonRows(sourceA, sourceB, ep1TextComparisonDef)

    // プレイヤーが全行を正しく判定
    const judgments = new Map<string, ComparisonAnswer>()
    let consecutiveErrors = 0

    for (const row of rows) {
      const result = evaluateRowJudgment(
        row,
        row.correctAnswer,
        row.correctAnswer,
        consecutiveErrors,
      )
      expect(result.correct).toBe(true)
      consecutiveErrors = result.consecutiveErrors
      judgments.set(row.id, row.correctAnswer)
    }

    // 全行判定完了
    expect(isAllRowsJudged(rows, judgments)).toBe(true)

    // 結果カード生成
    const session: CrossReferenceSession = {
      mode: 'text',
      leftRecordId: 'R-TM1-01',
      rightRecordId: 'testimony-showcase',
      rows: rows.map((r) => ({
        fieldName: r.fieldLabel,
        leftValue: r.valueA,
        rightValue: r.valueB,
        judgment:
          r.correctAnswer === 'match'
            ? ('○' as const)
            : r.correctAnswer === 'mismatch'
              ? ('×' as const)
              : ('△' as const),
      })),
    }
    const rowJudgments: RowJudgment[] = rows.map((r, i) => ({
      rowId: String(i),
      judgment: r.correctAnswer,
      isCorrect: true,
    }))

    const card = generateResultCard(session, rowJudgments, 'ep1-result-1')
    expect(card.summary).toBe('○4 / ×0 / △1')
    expect(card.rows).toHaveLength(5)
  })
})
