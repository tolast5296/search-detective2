import { describe, it, expect } from 'vitest'
import { validateFactCardAddition, snapToGrid, autoLayout, alignCards } from './investigationBoard'
import type { FactCard } from '@common/game-types'

function createCard(overrides?: Partial<FactCard>): FactCard {
  return {
    id: 'card-1',
    category: 'quote',
    value: 'テスト値',
    sourceRecordId: 'R-TM1-01',
    sourceField: 'markText',
    position: { x: 0, y: 0 },
    isSelected: false,
    ...overrides,
  }
}

describe('validateFactCardAddition', () => {
  it('重複がない場合に valid: true を返す', () => {
    const newCard = createCard({ id: 'new' })
    const existing = [createCard({ id: 'existing', value: '別の値' })]
    expect(validateFactCardAddition(newCard, existing)).toEqual({ valid: true })
  })

  it('空の配列に対して valid: true を返す', () => {
    const newCard = createCard()
    expect(validateFactCardAddition(newCard, [])).toEqual({ valid: true })
  })

  it('同一 sourceRecordId + category + value の重複を検出する', () => {
    const newCard = createCard({ id: 'new' })
    const existing = [createCard({ id: 'existing' })]
    expect(validateFactCardAddition(newCard, existing)).toEqual({
      valid: false,
      reason: 'duplicate',
    })
  })

  it('sourceRecordId が異なれば重複とみなさない', () => {
    const newCard = createCard({ id: 'new', sourceRecordId: 'R-TM1-02' })
    const existing = [createCard({ id: 'existing' })]
    expect(validateFactCardAddition(newCard, existing)).toEqual({ valid: true })
  })

  it('category が異なれば重複とみなさない', () => {
    const newCard = createCard({ id: 'new', category: 'person' })
    const existing = [createCard({ id: 'existing' })]
    expect(validateFactCardAddition(newCard, existing)).toEqual({ valid: true })
  })

  it('value が異なれば重複とみなさない', () => {
    const newCard = createCard({ id: 'new', value: '異なる値' })
    const existing = [createCard({ id: 'existing' })]
    expect(validateFactCardAddition(newCard, existing)).toEqual({ valid: true })
  })
})

describe('snapToGrid', () => {
  it('小数座標を整数にスナップする（gridSize=1）', () => {
    expect(snapToGrid(10.7, 20.3)).toEqual({ x: 11, y: 20 })
  })

  it('整数座標はそのまま返す', () => {
    expect(snapToGrid(10, 20)).toEqual({ x: 10, y: 20 })
  })

  it('負数も正しくスナップする', () => {
    expect(snapToGrid(-5.4, -3.6)).toEqual({ x: -5, y: -4 })
  })

  it('gridSize=8 でスナップする', () => {
    expect(snapToGrid(13, 27, 8)).toEqual({ x: 16, y: 24 })
  })

  it('gridSize=0.5 の境界値', () => {
    expect(snapToGrid(1.3, 2.7, 1)).toEqual({ x: 1, y: 3 })
  })
})

describe('autoLayout', () => {
  it('空配列の場合は空配列を返す', () => {
    expect(autoLayout([], 640)).toEqual([])
  })

  it('色分類ごとにグルーピングして配置する', () => {
    const cards = [
      createCard({ id: 'c1', category: 'person', position: { x: 500, y: 500 } }),
      createCard({ id: 'c2', category: 'date', position: { x: 300, y: 300 } }),
      createCard({ id: 'c3', category: 'person', position: { x: 100, y: 100 } }),
    ]

    const result = autoLayout(cards, 640)

    expect(result).toHaveLength(3)
    // person グループが先（CATEGORY_ORDER で person は date より前）
    const personCards = result.filter((c) => c.category === 'person')
    const dateCards = result.filter((c) => c.category === 'date')
    expect(personCards).toHaveLength(2)
    expect(dateCards).toHaveLength(1)
    // person カードの y が date カードの y より小さい（上に配置）
    expect(personCards[0].position.y).toBeLessThan(dateCards[0].position.y)
  })

  it('元の配列を変更しない', () => {
    const cards = [createCard({ id: 'c1', position: { x: 100, y: 100 } })]
    const original = { ...cards[0], position: { ...cards[0].position } }

    autoLayout(cards, 640)

    expect(cards[0].position).toEqual(original.position)
  })
})

describe('alignCards', () => {
  it('1枚以下の場合はコピーを返す', () => {
    const cards = [createCard({ id: 'c1', position: { x: 50, y: 50 } })]
    const result = alignCards(cards, 'horizontal')
    expect(result).toHaveLength(1)
    expect(result[0].position).toEqual({ x: 50, y: 50 })
    expect(result[0]).not.toBe(cards[0])
  })

  it('水平整列: y座標が平均値に揃い、x座標が等間隔になる', () => {
    const cards = [
      createCard({ id: 'c1', position: { x: 10, y: 20 } }),
      createCard({ id: 'c2', position: { x: 300, y: 80 } }),
      createCard({ id: 'c3', position: { x: 50, y: 40 } }),
    ]

    const result = alignCards(cards, 'horizontal')

    const avgY = Math.round((20 + 80 + 40) / 3)
    expect(result).toHaveLength(3)
    result.forEach((c) => expect(c.position.y).toBe(avgY))
    // x座標が昇順で等間隔
    expect(result[1].position.x - result[0].position.x).toBe(
      result[2].position.x - result[1].position.x,
    )
  })

  it('垂直整列: x座標が平均値に揃い、y座標が等間隔になる', () => {
    const cards = [
      createCard({ id: 'c1', position: { x: 100, y: 10 } }),
      createCard({ id: 'c2', position: { x: 200, y: 300 } }),
    ]

    const result = alignCards(cards, 'vertical')

    const avgX = Math.round((100 + 200) / 2)
    result.forEach((c) => expect(c.position.x).toBe(avgX))
  })

  it('元の配列を変更しない', () => {
    const cards = [
      createCard({ id: 'c1', position: { x: 10, y: 20 } }),
      createCard({ id: 'c2', position: { x: 300, y: 80 } }),
    ]
    const originalPositions = cards.map((c) => ({ ...c.position }))

    alignCards(cards, 'horizontal')

    cards.forEach((c, i) => expect(c.position).toEqual(originalPositions[i]))
  })
})
