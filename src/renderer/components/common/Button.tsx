import type { ReactNode } from 'react'

interface ButtonProps {
  variant: 'primary' | 'secondary' | 'ghost'
  onClick?: () => void
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
  children: ReactNode
}

export function Button({
  variant,
  onClick,
  disabled,
  type = 'button',
  children,
}: ButtonProps): JSX.Element {
  return (
    <button
      type={type}
      className={`button button--${variant}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  )
}
