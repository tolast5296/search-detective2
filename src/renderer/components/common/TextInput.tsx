interface TextInputProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  disabled?: boolean
  error?: string
  'aria-label'?: string
  id?: string
}

export function TextInput({
  value,
  onChange,
  placeholder,
  disabled,
  error,
  'aria-label': ariaLabel,
  id,
}: TextInputProps): JSX.Element {
  const errorId = id ? `${id}-error` : undefined
  return (
    <div className="text-input-wrapper">
      <input
        id={id}
        type="text"
        className={`text-input${error ? ' text-input--error' : ''}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
      />
      {error && (
        <span id={errorId} className="text-input-error" role="alert">
          {error}
        </span>
      )}
    </div>
  )
}
