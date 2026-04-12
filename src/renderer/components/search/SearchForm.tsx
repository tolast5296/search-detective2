import type { SearchForm as SearchFormData, ValidationError } from '@common/types/search'
import { TextInput } from '@renderer/components/common/TextInput'
import { DateInput } from '@renderer/components/common/DateInput'
import { Select } from '@renderer/components/common/Select'
import { Radio } from '@renderer/components/common/Radio'
import { Button } from '@renderer/components/common/Button'
import uiText from '@renderer/data/search-ui-text.json'

const t = uiText.searchForm

const RECORD_TYPE_OPTIONS = [
  { value: 'all', label: t.recordTypes.all },
  { value: 'patent', label: t.recordTypes.patent },
  { value: 'trademark', label: t.recordTypes.trademark },
  { value: 'design', label: t.recordTypes.design },
] as const

const STATUS_OPTIONS = Object.entries(t.statusOptions).map(([value, label]) => ({
  value,
  label,
}))

interface SearchFormProps {
  form: SearchFormData
  onChange: (updates: Partial<SearchFormData>) => void
  onSubmit: () => void
  onClear: () => void
  validationErrors: ValidationError[]
  disabled?: boolean
}

function isFormEmpty(form: SearchFormData): boolean {
  return (
    form.applicant === '' &&
    form.keyword === '' &&
    form.classificationCode === '' &&
    form.dateRange.from === null &&
    form.dateRange.to === null &&
    form.status === 'all' &&
    form.recordType === 'all'
  )
}

function getDateRangeError(form: SearchFormData): string | null {
  if (form.dateRange.from && form.dateRange.to && form.dateRange.from > form.dateRange.to) {
    return t.dateRangeError
  }
  return null
}

function getFieldError(field: string, validationErrors: ValidationError[]): string | undefined {
  return validationErrors.find((e) => e.field === field)?.message
}

export function SearchForm({
  form,
  onChange,
  onSubmit,
  onClear,
  validationErrors,
  disabled,
}: SearchFormProps): JSX.Element {
  const dateError = getDateRangeError(form)
  const formEmpty = isFormEmpty(form)
  const isSubmitDisabled = disabled || formEmpty || dateError !== null

  const handleSubmit = (e: React.FormEvent): void => {
    e.preventDefault()
    if (!isSubmitDisabled) onSubmit()
  }

  return (
    <form className="search-form" onSubmit={handleSubmit}>
      <fieldset className="search-form__record-type" disabled={disabled}>
        <legend>{t.recordTypeLabel}</legend>
        {RECORD_TYPE_OPTIONS.map((opt) => (
          <Radio
            key={opt.value}
            name="recordType"
            value={opt.value}
            checked={form.recordType === opt.value}
            onChange={(v) => onChange({ recordType: v as SearchFormData['recordType'] })}
            label={opt.label}
          />
        ))}
      </fieldset>

      <div className="search-form__fields">
        <div className="search-form__field">
          <label htmlFor="sf-applicant">{t.applicantLabel}</label>
          <TextInput
            id="sf-applicant"
            value={form.applicant}
            onChange={(v) => onChange({ applicant: v })}
            placeholder={t.applicantPlaceholder}
            disabled={disabled}
            error={getFieldError('applicant', validationErrors)}
          />
        </div>

        <div className="search-form__field">
          <label htmlFor="sf-keyword">{t.keywordLabel}</label>
          <TextInput
            id="sf-keyword"
            value={form.keyword}
            onChange={(v) => onChange({ keyword: v })}
            placeholder={t.keywordPlaceholder}
            disabled={disabled}
            error={getFieldError('keyword', validationErrors)}
          />
        </div>

        <div className="search-form__field">
          <label htmlFor="sf-classification">{t.classificationCodeLabel}</label>
          <TextInput
            id="sf-classification"
            value={form.classificationCode}
            onChange={(v) => onChange({ classificationCode: v })}
            placeholder={t.classificationCodePlaceholder}
            disabled={disabled}
            error={getFieldError('classificationCode', validationErrors)}
          />
        </div>

        <div className="search-form__field">
          <label>{t.dateRangeLabel}</label>
          <div className="search-form__date-range">
            <DateInput
              id="sf-date-from"
              value={form.dateRange.from}
              onChange={(v) => onChange({ dateRange: { ...form.dateRange, from: v } })}
              disabled={disabled}
              aria-label={t.dateRangeFrom}
            />
            <span>{t.dateRangeSeparator}</span>
            <DateInput
              id="sf-date-to"
              value={form.dateRange.to}
              onChange={(v) => onChange({ dateRange: { ...form.dateRange, to: v } })}
              disabled={disabled}
              aria-label={t.dateRangeTo}
            />
          </div>
          {dateError && (
            <span className="search-form__error" role="alert">
              {dateError}
            </span>
          )}
        </div>

        <div className="search-form__field">
          <label htmlFor="sf-status">{t.statusLabel}</label>
          <Select
            id="sf-status"
            value={form.status}
            onChange={(v) => onChange({ status: v as SearchFormData['status'] })}
            options={STATUS_OPTIONS}
            disabled={disabled}
          />
        </div>
      </div>

      <div className="search-form__actions">
        <Button variant="secondary" onClick={onClear} disabled={disabled}>
          {t.clearButton}
        </Button>
        <Button
          variant="primary"
          type="submit"
          disabled={isSubmitDisabled}
          aria-label={formEmpty ? t.emptyFieldsTooltip : undefined}
        >
          {t.searchButton}
        </Button>
      </div>
    </form>
  )
}
