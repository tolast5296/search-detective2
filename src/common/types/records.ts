/** レコード間参照（search_database_spec.md §1.1） */
export interface RecordReference {
  targetId: string
  type: 'citation' | 'relatedDesign' | 'assignment' | 'creatorLink' | 'priorArt'
  note?: string
}

/** 共通ベースレコード（search_database_spec.md §1.1） */
export interface BaseRecord {
  managementId: string
  displayId: string
  type: 'patent' | 'trademark' | 'design'
  title: string
  applicant: string
  inventor?: string
  filingDate: string
  registrationDate?: string
  status: string
  episode: number
  role: 'main' | 'noise' | 'dark' | 'filler'
  noiseId?: string
  discoveryChainId?: string
  substories: string[]
  searchableKeywords: string[]
  references: RecordReference[]
}

/** 特許レコード（search_database_spec.md §1.2） */
export interface PatentRecord extends BaseRecord {
  type: 'patent'
  ipcClassification: string
  claims: string
  specification: {
    technicalField: string
    problem: string
    solution: string
    otherEmbodiments?: string
    priorArtSection?: string
  }
  prosecutionHistory?: {
    events: Array<{
      date: string
      type: string
      detail: string
    }>
  }
}

/** 商標レコード（search_database_spec.md §1.3） */
export interface TrademarkRecord extends BaseRecord {
  type: 'trademark'
  markText: string
  niceClassification: number[]
  designatedGoods: string
  renewalStatus?: string
}

/** 意匠レコード（search_database_spec.md §1.4） */
export interface DesignRecord extends BaseRecord {
  type: 'design'
  article: string
  designClassification: string
  imageRef: string
  creator?: string
  isPartialDesign: boolean
  partialDesignNote?: string
  relatedDesignOf?: string
}
