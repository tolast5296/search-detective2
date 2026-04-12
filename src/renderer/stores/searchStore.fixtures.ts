import type { TrademarkRecord } from '@common/types/records'

/** テスト用の商標レコードを生成する */
export function createTrademarkRecord(overrides: Partial<TrademarkRecord> = {}): TrademarkRecord {
  return {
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
    searchableKeywords: ['つくも', '九十九屋', '九十九', '山瀬', '菓子'],
    references: [],
    markText: '九十九屋',
    niceClassification: [30],
    designatedGoods: '和生菓子、煎餅、パン',
    ...overrides,
  }
}

/** テスト用レコード群（第1話の4件） */
export function createEp1Records(): TrademarkRecord[] {
  return [
    createTrademarkRecord(),
    createTrademarkRecord({
      managementId: 'R-TM1-02',
      displayId: '登録第6890123号',
      title: '九十九里の風',
      applicant: '九十九里観光協会',
      filingDate: '2019-06-20',
      registrationDate: '2020-04-08',
      status: '登録',
      role: 'filler',
      searchableKeywords: ['つくも', '九十九里', '九十九里の風', '観光'],
      markText: '九十九里の風',
      niceClassification: [43],
      designatedGoods: '飲食物の提供',
    }),
    createTrademarkRecord({
      managementId: 'R-TM1-03',
      displayId: '登録第6345678号',
      title: 'つくも堂',
      applicant: '有限会社つくも堂',
      filingDate: '2017-11-08',
      registrationDate: '2019-01-15',
      status: '登録',
      role: 'filler',
      searchableKeywords: ['つくも', 'つくも堂', '書籍'],
      markText: 'つくも堂',
      niceClassification: [16],
      designatedGoods: '書籍、雑誌',
    }),
    createTrademarkRecord({
      managementId: 'R-TMX-01',
      displayId: '登録第6501234号',
      title: 'TSUKUMO',
      applicant: 'ツクモテクノロジーズ株式会社',
      filingDate: '2020-03-15',
      registrationDate: '2020-12-22',
      status: '登録',
      role: 'noise',
      noiseId: 'B-01',
      substories: ['SS-01'],
      searchableKeywords: ['つくも', 'ツクモ', 'TSUKUMO', 'AI', '人工知能'],
      markText: 'TSUKUMO',
      niceClassification: [9, 42],
      designatedGoods: 'コンピュータソフトウェア',
    }),
  ]
}
