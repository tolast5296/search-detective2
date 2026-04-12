interface DateInputProps {
  value: string | null
  onChange: (value: string | null) => void
  placeholder?: string
  disabled?: boolean
  id?: string
  'aria-label'?: string
}

export function DateInput({
  value,
  onChange,
  placeholder,
  disabled,
  id,
  'aria-label': ariaLabel,
}: DateInputProps): JSX.Element {
  return (
    <input
      id={id}
      type="date"
      className="date-input"
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value || null)}
      placeholder={placeholder}
      disabled={disabled}
      aria-label={ariaLabel}
    />
  )
}
