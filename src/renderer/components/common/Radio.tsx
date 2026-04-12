interface RadioProps {
  name: string
  value: string
  checked: boolean
  onChange: (value: string) => void
  label: string
  id?: string
}

export function Radio({ name, value, checked, onChange, label, id }: RadioProps): JSX.Element {
  const inputId = id ?? `${name}-${value}`
  return (
    <label className="radio" htmlFor={inputId}>
      <input
        id={inputId}
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
        className="radio-input"
      />
      <span className="radio-label">{label}</span>
    </label>
  )
}
