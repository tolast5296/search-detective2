interface BadgeProps {
  variant: 'patent' | 'trademark' | 'design'
  text: string
}

export function Badge({ variant, text }: BadgeProps): JSX.Element {
  return <span className={`badge badge--${variant}`}>{text}</span>
}
