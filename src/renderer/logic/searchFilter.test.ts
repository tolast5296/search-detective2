import { describe, it, expect } from 'vitest'
import { filterRecords, sortResults, toResultItem } from './searchFilter'
import type { TrademarkRecord } from '@common/types/records'
import type { SearchForm, ResultItem } from '@common/types/search'

/** 第1話の全4レコード（ep1_records.md §2 準拠） */
const ep1Records: TrademarkRecord[] = [
  {
    managementId: 'R-TM1-01',
    displayId: '商願2024-048215',
    type: 'trademark',
    title: '九十九屋',
    applicant: '山瀬 彩（個人）',
    filingDate: '2024-04-15',
    status: '審査中',
    episode: 1,
    role: 'main',
    substories: [],
    searchableKeywords: [
      'つくも',
      '九十九屋',
      '九十九',
      '山瀬',
      '菓子',
      '和菓子',
      '洋菓子',
      'パン',
    ],
    references: [],
    markText: '九十九屋',
    niceClassification: [30],
    designatedGoods:
      '和生菓子、半生菓子、干菓子、餅菓子、まんじゅう、どら焼き、大福餅、羊羹、煎餅、焼菓子、洋菓子、パン',
  },
  {
    managementId: 'R-TM1-02',
    displayId: '登録第6890123号',
    type: 'trademark',
    title: '九十九里の風',
    applicant: '九十九里観光協会',
    filingDate: '2019-06-20',
    registrationDate: '2020-04-08',
    status: '登録',
    episode: 1,
    role: 'filler',
    substories: [],
    searchableKeywords: ['つくも', '九十九', '九十九里'],
    references: [],
    markText: '九十九里の風',
    niceClassification: [43],
    designatedGoods: '飲食物の提供、宿泊施設の提供',
  },
  {
    managementId: 'R-TM1-03',
    displayId: '登録第6345678号',
    type: 'trademark',
    title: 'つくも堂',
    applicant: '有限会社つくも堂',
    filingDate: '2017-11-08',
    registrationDate: '2019-01-15',
    status: '登録',
    episode: 1,
    role: 'filler',
    substories: [],
    searchableKeywords: ['つくも', 'つくも堂'],
    references: [],
    markText: 'つくも堂',
    niceClassification: [16],
    designatedGoods: '書籍、雑誌、印刷物',
  },
  {
    managementId: 'R-TMX-01',
    displayId: '登録第6501234号',
    type: 'trademark',
    title: 'TSUKUMO',
    applicant: 'ツクモテクノロジーズ株式会社',
    filingDate: '2020-03-15',
    registrationDate: '2020-12-22',
    status: '登録',
    episode: 1,
    role: 'noise',
    noiseId: 'B-01',
    substories: ['SS-01'],
    searchableKeywords: [
      'つくも',
      'ツクモ',
      'TSUKUMO',
      'ツクモテクノロジーズ',
      'AI',
      'エージェント',
      '人工知能',
    ],
    references: [],
    markText: 'TSUKUMO',
    niceClassification: [9, 42],
    designatedGoods:
      '第9類：人工知能を利用したコンピュータソフトウェア、AIエージェントプログラム／第42類：人工知能を利用した情報処理サービス',
  },
]

/** デフォルトの検索フォーム（全フィールド初期値） */
function makeForm(overrides: Partial<SearchForm> = {}): SearchForm {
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

function ids(results: ResultItem[]): string[] {
  return results.map((r) => r.managementId)
}

describe('filterRecords', () => {
  describe('ep1_records.md §3.1 紙上検索シミュレーション', () => {
    it('キーワード「つくも」で4件ヒット', () => {
      const results = filterRecords(ep1Records, makeForm({ keyword: 'つくも' }))
      expect(ids(results)).toEqual(['R-TM1-01', 'R-TM1-02', 'R-TM1-03', 'R-TMX-01'])
    })

    it('出願人「山瀬」で1件ヒット（R-TM1-01）', () => {
      const results = filterRecords(ep1Records, makeForm({ applicant: '山瀬' }))
      expect(ids(results)).toEqual(['R-TM1-01'])
    })

    it('出願人「ツクモ」で1件ヒット（R-TMX-01）', () => {
      const results = filterRecords(ep1Records, makeForm({ applicant: 'ツクモ' }))
      expect(ids(results)).toEqual(['R-TMX-01'])
    })

    it('キーワード「菓子」で1件ヒット（R-TM1-01）', () => {
      const results = filterRecords(ep1Records, makeForm({ keyword: '菓子' }))
      expect(ids(results)).toEqual(['R-TM1-01'])
    })

    it('キーワード「九十九里」で1件ヒット（R-TM1-02）', () => {
      const results = filterRecords(ep1Records, makeForm({ keyword: '九十九里' }))
      expect(ids(results)).toEqual(['R-TM1-02'])
    })

    it('区分「30」で1件ヒット（R-TM1-01）', () => {
      const results = filterRecords(ep1Records, makeForm({ classificationCode: '30' }))
      expect(ids(results)).toEqual(['R-TM1-01'])
    })

    it('日付範囲「2024-04〜」で1件ヒット（R-TM1-01）', () => {
      const results = filterRecords(
        ep1Records,
        makeForm({ dateRange: { from: '2024-04-01', to: null } }),
      )
      expect(ids(results)).toEqual(['R-TM1-01'])
    })
  })

  describe('境界値テスト', () => {
    it('空の records 配列 → 空の結果', () => {
      const results = filterRecords([], makeForm({ keyword: 'つくも' }))
      expect(results).toEqual([])
    })

    it('1件のみのレコード配列 → 条件一致で1件', () => {
      const results = filterRecords([ep1Records[0]], makeForm({ keyword: 'つくも' }))
      expect(results).toHaveLength(1)
    })

    it('全フィールド初期値 → 全レコードを返す', () => {
      const results = filterRecords(ep1Records, makeForm())
      expect(results).toHaveLength(4)
    })

    it('全条件不一致 → 0件', () => {
      const results = filterRecords(
        ep1Records,
        makeForm({ applicant: '存在しない', keyword: 'zzz' }),
      )
      expect(results).toEqual([])
    })
  })

  describe('複合条件', () => {
    it('キーワードAND結合: 「つくも 菓子」で1件（R-TM1-01のみ）', () => {
      const results = filterRecords(ep1Records, makeForm({ keyword: 'つくも 菓子' }))
      expect(ids(results)).toEqual(['R-TM1-01'])
    })

    it('種別フィルタ: trademark のみ → 全4件', () => {
      const results = filterRecords(ep1Records, makeForm({ recordType: 'trademark' }))
      expect(results).toHaveLength(4)
    })

    it('種別フィルタ: patent → 0件（第1話は商標のみ）', () => {
      const results = filterRecords(ep1Records, makeForm({ recordType: 'patent' }))
      expect(results).toEqual([])
    })

    it('状態フィルタ: 日付範囲（終了日のみ） → 終了日以前', () => {
      const results = filterRecords(
        ep1Records,
        makeForm({ dateRange: { from: null, to: '2019-12-31' } }),
      )
      expect(ids(results)).toEqual(['R-TM1-02', 'R-TM1-03'])
    })
  })
})

describe('sortResults', () => {
  const items: ResultItem[] = ep1Records.map(toResultItem)

  it('filingDate: 出願日降順（デフォルト）', () => {
    const sorted = sortResults(items, 'filingDate')
    expect(ids(sorted)).toEqual(['R-TM1-01', 'R-TMX-01', 'R-TM1-02', 'R-TM1-03'])
  })

  it('filingDateAsc: 出願日昇順', () => {
    const sorted = sortResults(items, 'filingDateAsc')
    expect(ids(sorted)).toEqual(['R-TM1-03', 'R-TM1-02', 'R-TMX-01', 'R-TM1-01'])
  })

  it('registrationDate: 登録日降順（未登録は末尾）', () => {
    const sorted = sortResults(items, 'registrationDate')
    expect(ids(sorted)).toEqual(['R-TMX-01', 'R-TM1-02', 'R-TM1-03', 'R-TM1-01'])
  })

  it('同一日付は managementId の辞書順で安定ソート', () => {
    const sameDate: ResultItem[] = [
      { ...items[0], filingDate: '2024-01-01', managementId: 'B' },
      { ...items[1], filingDate: '2024-01-01', managementId: 'A' },
    ]
    const sorted = sortResults(sameDate, 'filingDate')
    expect(sorted[0].managementId).toBe('A')
    expect(sorted[1].managementId).toBe('B')
  })
})

describe('toResultItem', () => {
  it('BaseRecord から ResultItem に必要なフィールドを抽出する', () => {
    const result = toResultItem(ep1Records[0])
    expect(result).toEqual({
      managementId: 'R-TM1-01',
      displayId: '商願2024-048215',
      type: 'trademark',
      title: '九十九屋',
      applicant: '山瀬 彩（個人）',
      filingDate: '2024-04-15',
      registrationDate: undefined,
      status: '審査中',
    })
  })

  it('registrationDate がある場合も正しく抽出する', () => {
    const result = toResultItem(ep1Records[1])
    expect(result.registrationDate).toBe('2020-04-08')
  })
})
