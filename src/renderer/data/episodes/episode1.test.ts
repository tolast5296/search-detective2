import { describe, it, expect } from 'vitest'
import type { EpisodeData } from '@common/ipc-types'
import type { TrademarkRecord, BaseRecord } from '@common/types/records'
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
