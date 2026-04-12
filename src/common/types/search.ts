import type { BaseRecord, PatentRecord, TrademarkRecord, DesignRecord } from './records'

/** レコード種別フィルタ（state_management.md §4.2） */
export type RecordType = 'all' | 'patent' | 'trademark' | 'design'

/** レコード状態フィルタ（state_management.md §4.2） */
export type RecordStatus =
  | 'all'
  | 'examining'
  | 'registered'
  | 'rejected'
  | 'expired'
  | 'withdrawn'
  | 'noRenewal'

/** ソート順（state_management.md §4.2） */
export type SortOrder = 'filingDate' | 'filingDateAsc' | 'registrationDate'

/** 検索フォーム（state_management.md §4.2） */
export interface SearchForm {
  recordType: RecordType
  applicant: string
  keyword: string
  classificationCode: string
  dateRange: {
    from: string | null
    to: string | null
  }
  status: RecordStatus
}

/** バリデーションエラー（state_management.md §4.2） */
export interface ValidationError {
  field: keyof SearchForm | 'dateRange.from' | 'dateRange.to'
  message: string
}

/** 検索結果アイテム（state_management.md §4.2） */
export interface ResultItem {
  managementId: string
  displayId: string
  type: 'patent' | 'trademark' | 'design'
  title: string
  applicant: string
  filingDate: string
  registrationDate?: string
  status: string
}

/** 検索履歴アイテム（state_management.md §4.2） */
export interface HistoryItem {
  id: string
  executedAt: string
  conditions: SearchForm
  hitCount: number
}

/** レコード詳細の合成型 */
export type DetailRecord = PatentRecord | TrademarkRecord | DesignRecord

/** searchStore 全体型（state_management.md §4.2） */
export interface SearchState {
  searchForm: SearchForm
  validationErrors: ValidationError[]
  allRecords: BaseRecord[]
  results: ResultItem[]
  sortOrder: SortOrder
  currentPage: number
  totalPages: number
  totalHits: number
  selectedRecordId: string | null
  selectedRecord: DetailRecord | null
  activeTab: string
  searchHistory: HistoryItem[]
  isHistoryPanelOpen: boolean
}
