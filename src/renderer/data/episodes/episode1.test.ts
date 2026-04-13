import { describe, it, expect } from 'vitest'
import type { EpisodeData } from '@common/ipc-types'
import type { TrademarkRecord, BaseRecord } from '@common/types/records'
import type { ComparisonAnswer } from '@common/game-types'
import episode1 from './episode1.json'

const data = episode1 as unknown as EpisodeData

function isTrademarkRecord(record: BaseRecord): record is TrademarkRecord {
  return record.type === 'trademark'
}

describe('episode1.json スキーマ検証', () => {
  it('EpisodeData型のトップレベル構造に準拠する', () => {
    expect(data.episodeNumber).toBe(1)
    expect(data.title).toBe('看板娘の名前')
    expect(data.records).toBeInstanceOf(Array)
    expect(data.records).toHaveLength(4)
    expect(data.script).toBeDefined()
    expect(data.searchHints).toBeInstanceOf(Array)
  })

  it('全4レコードの管理IDが正しい', () => {
    const ids = data.records.map((r) => r.managementId)
    expect(ids).toEqual(['R-TM1-01', 'R-TM1-02', 'R-TM1-03', 'R-TMX-01'])
  })

  it('全レコードがTrademarkRecordとして型安全にパースできる', () => {
    for (const record of data.records) {
      expect(record.type).toBe('trademark')
      expect(isTrademarkRecord(record)).toBe(true)
      if (isTrademarkRecord(record)) {
        expect(record.markText).toBeDefined()
        expect(record.niceClassification).toBeInstanceOf(Array)
        expect(typeof record.designatedGoods).toBe('string')
      }
    }
  })

  it('全レコードがBaseRecordの必須フィールドを持つ', () => {
    for (const record of data.records) {
      expect(record.managementId).toBeTruthy()
      expect(record.displayId).toBeTruthy()
      expect(record.type).toBeTruthy()
      expect(record.title).toBeTruthy()
      expect(record.applicant).toBeTruthy()
      expect(record.filingDate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(record.status).toBeTruthy()
      expect(record.episode).toBe(1)
      expect(['main', 'noise', 'dark', 'filler']).toContain(record.role)
      expect(record.substories).toBeInstanceOf(Array)
      expect(record.searchableKeywords).toBeInstanceOf(Array)
      expect(record.searchableKeywords.length).toBeGreaterThan(0)
      expect(record.references).toBeInstanceOf(Array)
    }
  })
})

describe('R-TM1-01: 九十九屋（正解レコード）', () => {
  const record = data.records.find((r) => r.managementId === 'R-TM1-01')!

  it('書誌事項がep1_records.mdと一致する', () => {
    expect(record.displayId).toBe('商願2024-048215')
    expect(record.title).toBe('九十九屋')
    expect(record.applicant).toBe('山瀬 彩（個人）')
    expect(record.filingDate).toBe('2024-04-15')
    expect(record.registrationDate).toBeUndefined()
    expect(record.status).toBe('審査中')
    expect(record.role).toBe('main')
  })

  it('商標固有フィールドがep1_records.mdと一致する', () => {
    expect(isTrademarkRecord(record)).toBe(true)
    if (!isTrademarkRecord(record)) return
    expect(record.markText).toBe('九十九屋')
    expect(record.niceClassification).toEqual([30])
    expect(record.designatedGoods).toContain('和生菓子')
    expect(record.designatedGoods).toContain('煎餅')
    expect(record.designatedGoods).toContain('パン')
  })

  it('searchableKeywordsがep1_records.mdの定義と一致する', () => {
    expect(record.searchableKeywords).toEqual(
      expect.arrayContaining([
        'つくも',
        '九十九屋',
        '九十九',
        '山瀬',
        '菓子',
        '和菓子',
        '洋菓子',
        'パン',
      ]),
    )
  })
})

describe('R-TM1-02: 九十九里の風（filler）', () => {
  const record = data.records.find((r) => r.managementId === 'R-TM1-02')!

  it('フィールド値がep1_records.mdと一致する', () => {
    expect(record.displayId).toBe('登録第6890123号')
    expect(record.applicant).toBe('九十九里観光協会')
    expect(record.filingDate).toBe('2019-06-20')
    expect(record.registrationDate).toBe('2020-04-08')
    expect(record.status).toBe('登録')
    expect(record.role).toBe('filler')
  })

  it('区分が43（飲食サービス）である', () => {
    if (!isTrademarkRecord(record)) return
    expect(record.niceClassification).toEqual([43])
  })
})

describe('R-TM1-03: つくも堂（filler）', () => {
  const record = data.records.find((r) => r.managementId === 'R-TM1-03')!

  it('フィールド値がep1_records.mdと一致する', () => {
    expect(record.displayId).toBe('登録第6345678号')
    expect(record.applicant).toBe('有限会社つくも堂')
    expect(record.filingDate).toBe('2017-11-08')
    expect(record.registrationDate).toBe('2019-01-15')
    expect(record.status).toBe('登録')
    expect(record.role).toBe('filler')
  })

  it('区分が16（書籍）である', () => {
    if (!isTrademarkRecord(record)) return
    expect(record.niceClassification).toEqual([16])
  })
})

describe('R-TMX-01: TSUKUMO（noise）', () => {
  const record = data.records.find((r) => r.managementId === 'R-TMX-01')!

  it('フィールド値がcross_episode_records.mdと一致する', () => {
    expect(record.displayId).toBe('登録第6501234号')
    expect(record.applicant).toBe('ツクモテクノロジーズ株式会社')
    expect(record.filingDate).toBe('2020-03-15')
    expect(record.registrationDate).toBe('2020-12-22')
    expect(record.status).toBe('登録')
    expect(record.role).toBe('noise')
    expect(record.noiseId).toBe('B-01')
    expect(record.substories).toEqual(['SS-01'])
  })

  it('区分が9, 42（IT関連）である', () => {
    if (!isTrademarkRecord(record)) return
    expect(record.niceClassification).toEqual([9, 42])
  })

  it('searchableKeywordsにAI関連キーワードを含む', () => {
    expect(record.searchableKeywords).toEqual(
      expect.arrayContaining(['つくも', 'ツクモ', 'TSUKUMO', 'AI', '人工知能']),
    )
  })
})

describe('hypotheses: 仮説定義', () => {
  const hypotheses = data.hypotheses!

  it('3つの仮説が定義されている', () => {
    expect(hypotheses).toHaveLength(3)
  })

  it('仮説①「自分の店のための手続き」がcandidate状態', () => {
    const h1 = hypotheses.find((h) => h.id === 'hyp-ep1-01')!
    expect(h1.text).toBe('自分の店のための手続き')
    expect(h1.status).toBe('candidate')
    expect(h1.unlockCondition).toBeUndefined()
  })

  it('仮説②「計画的な乗っ取り」がcandidate状態', () => {
    const h2 = hypotheses.find((h) => h.id === 'hyp-ep1-02')!
    expect(h2.text).toBe('計画的な乗っ取り')
    expect(h2.status).toBe('candidate')
  })

  it('仮説③「暖簾分け」がlocked状態で解放条件付き', () => {
    const h3 = hypotheses.find((h) => h.id === 'hyp-ep1-03')!
    expect(h3.text).toBe('暖簾分け')
    expect(h3.status).toBe('locked')
    expect(h3.unlockCondition).toEqual({
      requiredEvidenceIds: ['cmp-1-timeline-blank'],
    })
  })

  it('各仮説にid, episodeId, text, statusが設定されている', () => {
    for (const h of hypotheses) {
      expect(h.id).toBeTruthy()
      expect(h.episodeId).toBe(1)
      expect(h.text).toBeTruthy()
      expect(['candidate', 'locked', 'eliminated']).toContain(h.status)
    }
  })
})

describe('eliminationPairings: 消去ペアリング', () => {
  const pairings = data.eliminationPairings!

  it('2つの消去ペアリングが定義されている', () => {
    expect(pairings).toHaveLength(2)
  })

  it('仮説①の消去: 指定商品リスト', () => {
    const p1 = pairings.find((p) => p.hypothesisId === 'hyp-ep1-01')!
    expect(p1.factCardRecordId).toBe('R-TM1-01')
    expect(p1.factCardField).toBe('designatedGoods')
    expect(p1.feedbackText).toContain('和菓子')
  })

  it('仮説②の消去: 2ヶ月空白の照合結果', () => {
    const p2 = pairings.find((p) => p.hypothesisId === 'hyp-ep1-02')!
    expect(p2.factCardRecordId).toBe('cmp-1-timeline-blank')
    expect(p2.feedbackText).toContain('迷い')
  })

  it('仮説IDが hypotheses の ID と一致する', () => {
    const hypIds = new Set(data.hypotheses!.map((h) => h.id))
    for (const p of pairings) {
      expect(hypIds.has(p.hypothesisId)).toBe(true)
    }
  })
})

describe('comparisonDefinitions: 照合対比行', () => {
  const defs = data.comparisonDefinitions!

  it('2つの対比定義が存在する', () => {
    expect(defs).toHaveLength(2)
  })

  it('タイムライン対比が6行定義されている', () => {
    const timeline = defs.find((d) => d.id === 'cmpdef-ep1-timeline')!
    expect(timeline.rows).toHaveLength(6)
    expect(timeline.resultCardTexts[0]).toContain('2ヶ月の空白')
  })

  it('テキスト対比（指定商品）が7行定義されている', () => {
    const goods = defs.find((d) => d.id === 'cmpdef-ep1-goods')!
    expect(goods.rows).toHaveLength(7)
    expect(goods.resultCardTexts[0]).toContain('父の仕事')
  })

  it('各対比行にid, fieldLabel, valueA, valueB, correctAnswerが設定されている', () => {
    const validAnswers: ComparisonAnswer[] = ['match', 'mismatch', 'unknown']
    for (const def of defs) {
      for (const row of def.rows) {
        expect(row.id).toBeTruthy()
        expect(row.fieldLabel).toBeTruthy()
        expect(typeof row.valueA).toBe('string')
        expect(typeof row.valueB).toBe('string')
        expect(validAnswers).toContain(row.correctAnswer)
      }
    }
  })
})

describe('rebuttalScenario: 反論シナリオ', () => {
  const scenario = data.rebuttalScenario!

  it('NPC主張テキストが設定されている', () => {
    expect(scenario.npcClaimText).toContain('計画的')
    expect(scenario.npcClaimText).toContain('乗っ取')
  })

  it('矛盾候補が3箇所定義されている', () => {
    expect(scenario.claims).toHaveLength(3)
  })

  it('正答が1箇所「計画的に」である', () => {
    const correctClaims = scenario.claims.filter((c) => c.isCorrect)
    expect(correctClaims).toHaveLength(1)
    expect(correctClaims[0].text).toBe('計画的に')
  })

  it('証拠要件が単体モードで定義されている', () => {
    expect(scenario.evidenceRequirement.mode).toBe('single')
    expect(scenario.evidenceRequirement.requiredCardIds).toHaveLength(1)
  })

  it('ヒントテキストが段階別（3段階）に定義されている', () => {
    expect(scenario.hintTexts).toHaveLength(3)
    expect(scenario.hintTexts[0]).toBeTruthy()
  })

  it('協働展開テキストが定義されている', () => {
    expect(scenario.cooperativeText).toContain('出せなかった')
  })
})

describe('searchHints: ヒントテキスト', () => {
  const hints = data.searchHints

  it('10件のヒントが定義されている', () => {
    expect(hints).toHaveLength(10)
  })

  it('各ヒントに必須フィールドが設定されている', () => {
    for (const h of hints) {
      expect(h.triggerId).toBeTruthy()
      expect(h.hintText).toBeTruthy()
      expect(typeof h.phase).toBe('number')
    }
  })

  it('フェーズ1, 2, 3のヒントが存在する', () => {
    const phases = new Set(hints.map((h) => h.phase))
    expect(phases.has(1)).toBe(true)
    expect(phases.has(2)).toBe(true)
    expect(phases.has(3)).toBe(true)
  })

  it('アイドルヒントと詰まり検知ヒントの両方が存在する', () => {
    const idleHints = hints.filter((h) => h.triggerId.includes('idle'))
    const stuckHints = hints.filter((h) => h.triggerId.includes('stuckDetection'))
    expect(idleHints.length).toBeGreaterThan(0)
    expect(stuckHints.length).toBeGreaterThan(0)
  })
})
