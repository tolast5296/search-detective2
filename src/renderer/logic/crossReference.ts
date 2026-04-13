import type {
  FactCard,
  ComparisonDefinition,
  ComparisonRow,
  ComparisonAnswer,
  DiffSegment,
  RowJudgment,
  CrossReferenceSession,
  CrossReferenceResultCard,
  CrossReferenceRow,
  JudgmentMark,
} from '@common/game-types'

/**
 * 2つの事実カードとエピソード定義から対比行配列を構築する
 * （cross_reference_view.md §2, data_flow.md §6）
 */
export function buildComparisonRows(
  _sourceA: FactCard,
  _sourceB: FactCard,
  comparisonDef: ComparisonDefinition,
): ComparisonRow[] {
  return comparisonDef.rows.map((row) => ({
    id: row.id,
    fieldLabel: row.fieldLabel,
    valueA: row.valueA,
    valueB: row.valueB,
    correctAnswer: row.correctAnswer,
  }))
}

/**
 * プレイヤーの判定が正解と一致するかを検証する
 * （cross_reference_view.md §1.9）
 */
export function evaluateRowJudgment(
  _row: ComparisonRow,
  playerJudgment: ComparisonAnswer,
  correctAnswer: ComparisonAnswer,
  previousConsecutiveErrors: number,
): { correct: boolean; consecutiveErrors: number } {
  const correct = playerJudgment === correctAnswer
  return {
    correct,
    consecutiveErrors: correct ? 0 : previousConsecutiveErrors + 1,
  }
}

/**
 * 2つのテキストの差分箇所を検出する（文字列レベルの単純比較）
 * （cross_reference_view.md §2.5）
 */
export function detectTextDifferences(textA: string, textB: string): DiffSegment[] {
  if (textA === textB) {
    return [{ text: textA, isDifferent: false }]
  }

  const segments: DiffSegment[] = []
  const maxLen = Math.max(textA.length, textB.length)
  let i = 0

  while (i < maxLen) {
    if (i < textA.length && i < textB.length && textA[i] === textB[i]) {
      // 一致する連続区間を収集
      const matchStart = i
      while (i < textA.length && i < textB.length && textA[i] === textB[i]) {
        i++
      }
      segments.push({ text: textA.slice(matchStart, i), isDifferent: false })
    } else {
      // 不一致区間を収集
      const diffStart = i
      while (i < maxLen && (i >= textA.length || i >= textB.length || textA[i] !== textB[i])) {
        i++
      }
      // textBの差分部分を表示（比較対象側）
      const diffTextB = textB.slice(diffStart, Math.min(i, textB.length))
      const diffTextA = textA.slice(diffStart, Math.min(i, textA.length))
      const diffText = diffTextB || diffTextA
      if (diffText) {
        segments.push({ text: diffText, isDifferent: true })
      }
    }
  }

  return segments
}

/**
 * 2回連続誤答で差分ハイライトを表示するかを判定する
 * （cross_reference_view.md §1.9: 2回連続誤答でフィールド値の差分箇所をハイライト）
 */
export function shouldShowDiffHighlight(consecutiveErrors: number): boolean {
  return consecutiveErrors >= 2
}

/**
 * 全行判定完了後に照合結果カードを生成する
 * （cross_reference_view.md §5）
 */
export function generateResultCard(
  session: CrossReferenceSession,
  judgments: RowJudgment[],
  resultCardId: string,
): CrossReferenceResultCard {
  const matchCount = judgments.filter((j) => j.judgment === 'match').length
  const mismatchCount = judgments.filter((j) => j.judgment === 'mismatch').length
  const unknownCount = judgments.filter((j) => j.judgment === 'unknown').length
  const summary = `○${matchCount} / ×${mismatchCount} / △${unknownCount}`

  const rows: CrossReferenceRow[] = session.rows.map((row, index) => {
    const judgment = judgments[index]
    const mark = judgment ? answerToMark(judgment.judgment) : null
    return {
      fieldName: row.fieldName,
      leftValue: row.leftValue,
      rightValue: row.rightValue,
      judgment: mark,
    }
  })

  return {
    id: resultCardId,
    sessionMode: session.mode,
    leftRecordId: session.leftRecordId,
    rightRecordId: session.rightRecordId,
    summary,
    rows,
  }
}

/** ComparisonAnswer → JudgmentMark 変換 */
function answerToMark(answer: ComparisonAnswer): JudgmentMark {
  switch (answer) {
    case 'match':
      return '○'
    case 'mismatch':
      return '×'
    case 'unknown':
      return '△'
  }
}

/**
 * 全行の判定が完了したかを検証する
 * （cross_reference_view.md §5.1）
 */
export function isAllRowsJudged(
  rows: ComparisonRow[],
  judgments: Map<string, ComparisonAnswer>,
): boolean {
  return rows.length > 0 && rows.every((row) => judgments.has(row.id))
}
