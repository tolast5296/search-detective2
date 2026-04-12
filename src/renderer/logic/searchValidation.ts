import type { SearchForm, ValidationError } from '@common/types/search'

/**
 * 検索フォームのバリデーション（search_screens.md §2.3）
 *
 * - 日付範囲で開始日 > 終了日 → エラー
 * - 全フィールド空欄 → エラー
 * - エラーなし → 空配列
 */
export function validateSearchForm(form: SearchForm): ValidationError[] {
  const errors: ValidationError[] = []

  if (form.dateRange.from && form.dateRange.to && form.dateRange.from > form.dateRange.to) {
    errors.push({
      field: 'dateRange.from',
      message: '開始日は終了日以前の日付を指定してください',
    })
  }

  const hasInput =
    form.applicant !== '' ||
    form.keyword !== '' ||
    form.classificationCode !== '' ||
    form.dateRange.from !== null ||
    form.dateRange.to !== null ||
    form.status !== 'all'

  if (!hasInput) {
    errors.push({
      field: 'keyword',
      message: '少なくとも1フィールドを入力してください',
    })
  }

  return errors
}

/** SearchForm の全フィールドが一致するか判定する */
export function isSearchFormEqual(a: SearchForm, b: SearchForm): boolean {
  return (
    a.recordType === b.recordType &&
    a.applicant === b.applicant &&
    a.keyword === b.keyword &&
    a.classificationCode === b.classificationCode &&
    a.dateRange.from === b.dateRange.from &&
    a.dateRange.to === b.dateRange.to &&
    a.status === b.status
  )
}
