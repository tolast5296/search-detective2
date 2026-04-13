import type { FactCard } from '@common/game-types'

/**
 * 調査ボード pure functions（investigation_board.md §1-§4 準拠）
 *
 * ストア読み書き・IPC・DOM操作・Math.random() 直接使用なし
 */

/** 重複カード検出: 同一 recordId + type + value の組み合わせ */
export function validateFactCardAddition(
  newCard: FactCard,
  existingCards: FactCard[],
): { valid: boolean; reason?: string } {
  const duplicate = existingCards.some(
    (card) =>
      card.sourceRecordId === newCard.sourceRecordId &&
      card.category === newCard.category &&
      card.value === newCard.value,
  )
  if (duplicate) {
    return { valid: false, reason: 'duplicate' }
  }
  return { valid: true }
}

/** 座標を gridSize の倍数にスナップ（デフォルト gridSize=1 → 整数px） */
export function snapToGrid(x: number, y: number, gridSize: number = 1): { x: number; y: number } {
  return {
    x: Math.round(x / gridSize) * gridSize,
    y: Math.round(y / gridSize) * gridSize,
  }
}

/** カード幅・高さの定数 */
const CARD_WIDTH = 200
const CARD_HEIGHT = 80
const CARD_GAP = 16

/** カテゴリ表示順 */
const CATEGORY_ORDER: FactCard['category'][] = [
  'person',
  'date',
  'classification',
  'claim',
  'status',
  'quote',
  'relation',
]

/**
 * カードを色分類ごとにグルーピングして自動配置する
 * 元の配列を変更しない（新配列を返す）
 */
export function autoLayout(cards: FactCard[], canvasWidth: number): FactCard[] {
  if (cards.length === 0) return []

  const groups = new Map<FactCard['category'], FactCard[]>()
  for (const card of cards) {
    const group = groups.get(card.category) ?? []
    group.push(card)
    groups.set(card.category, group)
  }

  const result: FactCard[] = []
  let groupY = CARD_GAP
  const maxCardsPerRow = Math.max(1, Math.floor((canvasWidth - CARD_GAP) / (CARD_WIDTH + CARD_GAP)))

  for (const category of CATEGORY_ORDER) {
    const group = groups.get(category)
    if (!group || group.length === 0) continue

    for (let i = 0; i < group.length; i++) {
      const col = i % maxCardsPerRow
      const row = Math.floor(i / maxCardsPerRow)
      result.push({
        ...group[i],
        position: {
          x: CARD_GAP + col * (CARD_WIDTH + CARD_GAP),
          y: groupY + row * (CARD_HEIGHT + CARD_GAP),
        },
      })
    }

    const rowsInGroup = Math.ceil(group.length / maxCardsPerRow)
    groupY += rowsInGroup * (CARD_HEIGHT + CARD_GAP) + CARD_GAP
  }

  return result
}

/**
 * 選択されたカードを水平/垂直に整列する
 * 元の配列を変更しない（新配列を返す）
 */
export function alignCards(cards: FactCard[], axis: 'horizontal' | 'vertical'): FactCard[] {
  if (cards.length <= 1) return cards.map((c) => ({ ...c }))

  const sorted = [...cards].sort((a, b) =>
    axis === 'horizontal' ? a.position.x - b.position.x : a.position.y - b.position.y,
  )

  if (axis === 'horizontal') {
    const avgY = Math.round(sorted.reduce((sum, c) => sum + c.position.y, 0) / sorted.length)
    return sorted.map((card, i) => ({
      ...card,
      position: {
        x: sorted[0].position.x + i * (CARD_WIDTH + CARD_GAP),
        y: avgY,
      },
    }))
  }

  const avgX = Math.round(sorted.reduce((sum, c) => sum + c.position.x, 0) / sorted.length)
  return sorted.map((card, i) => ({
    ...card,
    position: {
      x: avgX,
      y: sorted[0].position.y + i * (CARD_HEIGHT + CARD_GAP),
    },
  }))
}
