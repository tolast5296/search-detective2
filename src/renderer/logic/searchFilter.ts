import type { BaseRecord, TrademarkRecord, PatentRecord, DesignRecord } from '@common/types/records'
import type { SearchForm, ResultItem, SortOrder } from '@common/types/search'

/** BaseRecord から ResultItem に変換する */
export function toResultItem(record: BaseRecord): ResultItem {
  return {
    managementId: record.managementId,
    displayId: record.displayId,
    type: record.type,
    title: record.title,
    applicant: record.applicant,
    filingDate: record.filingDate,
    registrationDate: record.registrationDate,
    status: record.status,
  }
}

/** 出願人フィールド: applicant + inventor/creator に対する部分一致（大文字小文字不問） */
function matchesApplicant(record: BaseRecord, query: string): boolean {
  const q = query.toLowerCase()
  if (record.applicant.toLowerCase().includes(q)) return true
  if (record.inventor && record.inventor.toLowerCase().includes(q)) return true
  if (record.type === 'design' && (record as DesignRecord).creator) {
    if ((record as DesignRecord).creator!.toLowerCase().includes(q)) return true
  }
  return false
}

/** キーワードフィールド: 複数語AND結合で対象フィールドを横断検索 */
function matchesKeyword(record: BaseRecord, query: string): boolean {
  const words = query.split(/\s+/).filter(Boolean)
  if (words.length === 0) return true

  const targets = buildKeywordTargets(record)

  return words.every((word) => {
    const w = word.toLowerCase()
    return targets.some((t) => t.toLowerCase().includes(w))
  })
}

function buildKeywordTargets(record: BaseRecord): string[] {
  const targets: string[] = [record.title, ...record.searchableKeywords]

  if (record.type === 'trademark') {
    const tm = record as TrademarkRecord
    targets.push(tm.designatedGoods)
  }

  if (record.type === 'patent') {
    const pt = record as PatentRecord
    targets.push(pt.specification.technicalField)
    targets.push(pt.specification.problem)
    targets.push(pt.specification.solution)
  }

  return targets
}

/** 分類コードフィールド: 前方一致 */
function matchesClassification(record: BaseRecord, code: string): boolean {
  const c = code.toLowerCase()

  if (record.type === 'patent') {
    return (record as PatentRecord).ipcClassification.toLowerCase().startsWith(c)
  }

  if (record.type === 'trademark') {
    const tm = record as TrademarkRecord
    return tm.niceClassification.some((n) => String(n).startsWith(c))
  }

  if (record.type === 'design') {
    return (record as DesignRecord).designClassification.toLowerCase().startsWith(c)
  }

  return false
}

/** 日付範囲: filingDate を対象 */
function matchesDateRange(record: BaseRecord, from: string | null, to: string | null): boolean {
  if (from && record.filingDate < from) return false
  if (to && record.filingDate > to) return false
  return true
}

/**
 * レコードを検索条件でフィルタリングする（search_database_spec.md §3.1）
 *
 * 全フィールドが初期値の場合は全レコードを返す。
 * 入力があるフィールドのみでフィルタする（AND結合）。
 */
export function filterRecords(records: BaseRecord[], form: SearchForm): ResultItem[] {
  return records
    .filter((record) => {
      if (form.recordType !== 'all' && record.type !== form.recordType) return false
      if (form.applicant && !matchesApplicant(record, form.applicant)) return false
      if (form.keyword && !matchesKeyword(record, form.keyword)) return false
      if (form.classificationCode && !matchesClassification(record, form.classificationCode))
        return false
      if (
        (form.dateRange.from || form.dateRange.to) &&
        !matchesDateRange(record, form.dateRange.from, form.dateRange.to)
      )
        return false
      if (form.status !== 'all' && record.status !== form.status) return false
      return true
    })
    .map(toResultItem)
}

/**
 * 検索結果をソートする（search_database_spec.md §3.3）
 *
 * 日付が同一の場合は managementId の辞書順で安定ソート。
 */
export function sortResults(results: ResultItem[], order: SortOrder): ResultItem[] {
  const sorted = [...results]
  sorted.sort((a, b) => {
    let cmp: number
    switch (order) {
      case 'filingDate':
        cmp = b.filingDate.localeCompare(a.filingDate)
        break
      case 'filingDateAsc':
        cmp = a.filingDate.localeCompare(b.filingDate)
        break
      case 'registrationDate': {
        const aDate = a.registrationDate ?? ''
        const bDate = b.registrationDate ?? ''
        cmp = bDate.localeCompare(aDate)
        break
      }
    }
    return cmp !== 0 ? cmp : a.managementId.localeCompare(b.managementId)
  })
  return sorted
}
