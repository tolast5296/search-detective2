import type { ReactNode } from 'react'

interface ButtonProps {
  variant: 'primary' | 'secondary' | 'ghost'
  onClick?: () => void
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
  children: ReactNode
  'aria-label'?: string
}

export function Button({
  variant,
  onClick,
  disabled,
  type = 'button',
  children,
  'aria-label': ariaLabel,
}: ButtonProps): JSX.Element {
  return (
    <button
      type={type}
      className={`button button--${variant}`}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  )
}
