import { describe, it, expect } from 'vitest'
import type { CrossEpisodeRecordCollection } from '@common/types/cross-episode'
import type { BaseRecord, TrademarkRecord, PatentRecord, DesignRecord } from '@common/types/records'
import { filterRecords } from '@renderer/logic/searchFilter'
import type { SearchForm } from '@common/types/search'
import rawData from './cross_episode_records.json'

const data = rawData as unknown as CrossEpisodeRecordCollection

function defaultForm(overrides: Partial<SearchForm> = {}): SearchForm {
  return {
    recordType: 'all',
    applicant: '',
    keyword: '',
    classificationCode: '',
    dateRange: { from: null, to: null },
    status: 'all',
    ...overrides,
  }
}

describe('cross_episode_records.json スキーマ検証', () => {
  it('CrossEpisodeRecordCollectionの構造に準拠する', () => {
    expect(data.version).toBe(1)
    expect(data.description).toBeTruthy()
    expect(data.records).toBeInstanceOf(Array)
    expect(data.searchPathways).toBeInstanceOf(Array)
  })

  it('4件のレコードが含まれる', () => {
    expect(data.records).toHaveLength(4)
  })

  it('管理IDが正しい順序で並ぶ', () => {
    const ids = data.records.map((r) => r.managementId)
    expect(ids).toEqual(['R-TMX-01', 'R-PTX-01', 'R-DSX-01', 'R-DSX-02'])
  })

  it('全レコードがBaseRecordの必須フィールドを持つ', () => {
    for (const record of data.records) {
      expect(record.managementId).toBeTruthy()
      expect(record.displayId).toBeTruthy()
      expect(record.type).toBeTruthy()
      expect(record.title).toBeTruthy()
      expect(record.applicant).toBeTruthy()
      expect(record.filingDate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(typeof record.episode).toBe('number')
      expect(record.substories).toBeInstanceOf(Array)
      expect(record.searchableKeywords).toBeInstanceOf(Array)
      expect(record.searchableKeywords.length).toBeGreaterThan(0)
      expect(record.references).toBeInstanceOf(Array)
    }
  })

  it('全レコードがrole=noiseである', () => {
    for (const record of data.records) {
      expect(record.role).toBe('noise')
    }
  })

  it('全レコードにnoiseIdが設定されている', () => {
    for (const record of data.records) {
      expect(record.noiseId).toBeTruthy()
    }
  })

  it('全レコードの出願人がツクモテクノロジーズである', () => {
    for (const record of data.records) {
      expect(record.applicant).toBe('ツクモテクノロジーズ株式会社')
    }
  })
})

describe('R-TMX-01: TSUKUMO商標（B-01）', () => {
  const record = data.records.find((r) => r.managementId === 'R-TMX-01')! as TrademarkRecord

  it('書誌事項がcross_episode_records.mdと一致する', () => {
    expect(record.displayId).toBe('登録第6501234号')
    expect(record.title).toBe('TSUKUMO')
    expect(record.filingDate).toBe('2020-03-15')
    expect(record.registrationDate).toBe('2020-12-22')
    expect(record.status).toBe('登録')
    expect(record.episode).toBe(1)
    expect(record.role).toBe('noise')
    expect(record.noiseId).toBe('B-01')
    expect(record.substories).toEqual(['SS-01'])
  })

  it('商標固有フィールドが正しい', () => {
    expect(record.type).toBe('trademark')
    expect(record.markText).toBe('TSUKUMO')
    expect(record.niceClassification).toEqual([9, 42])
    expect(record.designatedGoods).toContain('AIエージェントプログラム')
  })

  it('searchableKeywordsにD-01/D-02のキーワードを含む', () => {
    expect(record.searchableKeywords).toEqual(
      expect.arrayContaining(['つくも', 'ツクモ', 'TSUKUMO', 'AI', '人工知能']),
    )
  })
})

describe('R-PTX-01: TSUKUMO特許（B-02/B-03）', () => {
  const record = data.records.find((r) => r.managementId === 'R-PTX-01')! as PatentRecord

  it('書誌事項がcross_episode_records.mdと一致する', () => {
    expect(record.displayId).toBe('特許第6845123号')
    expect(record.title).toBe('消去法的推論による自動判定エージェント')
    expect(record.applicant).toBe('ツクモテクノロジーズ株式会社')
    expect(record.inventor).toBe('笹原')
    expect(record.filingDate).toBe('2019-07-08')
    expect(record.registrationDate).toBe('2020-09-18')
    expect(record.status).toBe('登録')
    expect(record.episode).toBe(2)
    expect(record.noiseId).toBe('B-02')
    expect(record.substories).toEqual(['SS-01', 'SS-03'])
  })

  it('特許固有フィールドが正しい', () => {
    expect(record.type).toBe('patent')
    expect(record.ipcClassification).toBe('G06N 5/04')
    expect(record.claims).toContain('外部からのタスク指示を受信し')
    expect(record.claims).toContain('仮説を生成し')
    expect(record.claims).toContain('反証された仮説を排除し')
    expect(record.claims).toContain('残存した仮説を結果として出力する')
  })

  it('明細書にOption B（自律構成）が含まれる', () => {
    expect(record.specification.otherEmbodiments).toContain('自律的にタスクを生成')
  })

  it('明細書の技術分野・課題・解決手段が設定されている', () => {
    expect(record.specification.technicalField).toContain('消去法的推論')
    expect(record.specification.problem).toContain('生成的アプローチ')
    expect(record.specification.solution).toContain('消去的アプローチ')
  })

  it('prosecutionHistoryに4イベントが存在する', () => {
    expect(record.prosecutionHistory).toBeDefined()
    expect(record.prosecutionHistory!.events).toHaveLength(4)
  })

  it('prosecutionHistoryに名義変更イベントが含まれる', () => {
    const transfer = record.prosecutionHistory!.events.find((e) => e.type === '名義変更')
    expect(transfer).toBeDefined()
    expect(transfer!.date).toBe('2024-02-15')
    expect(transfer!.detail).toContain('パラゴンライセンシンググループ')
  })

  it('searchableKeywordsにD-03/D-04/D-05のキーワードを含む', () => {
    expect(record.searchableKeywords).toEqual(
      expect.arrayContaining([
        '消去法',
        '推論',
        '排除',
        'AIエージェント',
        'タスク実行',
        '汎用AIエージェント',
        'タスク実行エージェント',
      ]),
    )
  })
})

describe('R-DSX-01: TSUKUMOアバター意匠（B-04）', () => {
  const record = data.records.find((r) => r.managementId === 'R-DSX-01')! as DesignRecord

  it('書誌事項がcross_episode_records.mdと一致する', () => {
    expect(record.displayId).toBe('意匠登録第1650789号')
    expect(record.title).toBe('AIエージェント用アバター画像')
    expect(record.filingDate).toBe('2020-01-20')
    expect(record.registrationDate).toBe('2020-08-12')
    expect(record.status).toBe('登録')
    expect(record.episode).toBe(4)
    expect(record.noiseId).toBe('B-04')
    expect(record.substories).toEqual(['SS-01'])
  })

  it('意匠固有フィールドが正しい', () => {
    expect(record.type).toBe('design')
    expect(record.article).toBe('画像意匠（AIエージェント用アバター）')
    expect(record.designClassification).toBe('14-04')
    expect(record.imageRef).toBe('assets/designs/dsx-01-tsukumo-avatar.png')
    expect(record.creator).toBe('笹原')
    expect(record.isPartialDesign).toBe(false)
  })

  it('referencesにR-DSX-02への参照が含まれる', () => {
    const ref = record.references.find((r) => r.targetId === 'R-DSX-02')
    expect(ref).toBeDefined()
    expect(ref!.type).toBe('relatedDesign')
  })
})

describe('R-DSX-02: TSUKUMOアバターバリエーション（B-05）', () => {
  const record = data.records.find((r) => r.managementId === 'R-DSX-02')! as DesignRecord

  it('書誌事項がcross_episode_records.mdと一致する', () => {
    expect(record.displayId).toBe('意匠登録第1650790号')
    expect(record.title).toBe('AIエージェント用アバター画像（バリエーション）')
    expect(record.filingDate).toBe('2020-03-10')
    expect(record.registrationDate).toBe('2020-10-05')
    expect(record.status).toBe('登録')
    expect(record.episode).toBe(4)
    expect(record.noiseId).toBe('B-05')
    expect(record.substories).toEqual(['SS-01'])
  })

  it('relatedDesignOfがR-DSX-01を指す', () => {
    expect(record.relatedDesignOf).toBe('R-DSX-01')
  })

  it('referencesにR-DSX-01への参照が含まれる', () => {
    const ref = record.references.find((r) => r.targetId === 'R-DSX-01')
    expect(ref).toBeDefined()
    expect(ref!.type).toBe('relatedDesign')
  })
})

describe('相互参照の整合性', () => {
  it('R-DSX-01とR-DSX-02の双方向参照が設定されている', () => {
    const dsx01 = data.records.find((r) => r.managementId === 'R-DSX-01')!
    const dsx02 = data.records.find((r) => r.managementId === 'R-DSX-02')!

    expect(dsx01.references.some((r) => r.targetId === 'R-DSX-02')).toBe(true)
    expect(dsx02.references.some((r) => r.targetId === 'R-DSX-01')).toBe(true)
  })

  it('全referencesのtargetIdがrecords内に存在する', () => {
    const allIds = new Set(data.records.map((r) => r.managementId))
    for (const record of data.records) {
      for (const ref of record.references) {
        expect(allIds.has(ref.targetId)).toBe(true)
      }
    }
  })
})

describe('searchPathways: 検索経路メタデータ', () => {
  it('5件のpathwayが定義されている', () => {
    expect(data.searchPathways).toHaveLength(5)
  })

  it('各pathwayにpathwayId, keywords, targetRecordIdsが設定されている', () => {
    for (const p of data.searchPathways) {
      expect(p.pathwayId).toMatch(/^D-\d{2}$/)
      expect(p.keywords).toBeInstanceOf(Array)
      expect(p.keywords.length).toBeGreaterThan(0)
      expect(p.targetRecordIds).toBeInstanceOf(Array)
      expect(p.targetRecordIds.length).toBeGreaterThan(0)
    }
  })

  it('targetRecordIdsがrecords内の管理IDを参照している', () => {
    const allIds = new Set(data.records.map((r) => r.managementId))
    for (const p of data.searchPathways) {
      for (const id of p.targetRecordIds) {
        expect(allIds.has(id)).toBe(true)
      }
    }
  })
})

describe('D-xx検索経路の実証（filterRecords）', () => {
  const allRecords = data.records as BaseRecord[]

  it('D-01: 「つくも」でR-TMX-01がヒットする', () => {
    const results = filterRecords(allRecords, defaultForm({ keyword: 'つくも' }))
    expect(results.some((r) => r.managementId === 'R-TMX-01')).toBe(true)
  })

  it('D-02: 「TSUKUMO」でR-TMX-01とR-PTX-01がヒットする', () => {
    const results = filterRecords(allRecords, defaultForm({ keyword: 'TSUKUMO' }))
    const ids = results.map((r) => r.managementId)
    expect(ids).toEqual(expect.arrayContaining(['R-TMX-01', 'R-PTX-01']))
  })

  it('D-03: 「消去法」でR-PTX-01がヒットする', () => {
    const results = filterRecords(allRecords, defaultForm({ keyword: '消去法' }))
    expect(results.some((r) => r.managementId === 'R-PTX-01')).toBe(true)
  })

  it('D-04: 「汎用AIエージェント」でR-PTX-01がヒットする', () => {
    const results = filterRecords(allRecords, defaultForm({ keyword: '汎用AIエージェント' }))
    expect(results.some((r) => r.managementId === 'R-PTX-01')).toBe(true)
  })

  it('D-05: 「タスク実行エージェント」でR-PTX-01がヒットする', () => {
    const results = filterRecords(allRecords, defaultForm({ keyword: 'タスク実行エージェント' }))
    expect(results.some((r) => r.managementId === 'R-PTX-01')).toBe(true)
  })
})
