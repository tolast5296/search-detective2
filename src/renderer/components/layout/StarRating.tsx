/**
 * ★評価表示コンポーネント（investigation_report.md §2.3）
 * 五芒星SVGを塗りつぶし/空で表示する
 */

interface StarRatingProps {
  filled: number
  max?: number
  label: string
}

const STAR_PATH =
  'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z'

function StarIcon({ isFilled }: { isFilled: boolean }): JSX.Element {
  return (
    <svg
      className={`investigation-report__star ${isFilled ? 'investigation-report__star--filled' : 'investigation-report__star--empty'}`}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path d={STAR_PATH} fill="currentColor" />
    </svg>
  )
}

export function StarRating({ filled, max = 3, label }: StarRatingProps): JSX.Element {
  return (
    <div
      className="investigation-report__stars"
      role="img"
      aria-label={`${label}: 星${filled}つ（${max}段階中）`}
    >
      {Array.from({ length: max }, (_, i) => (
        <StarIcon key={i} isFilled={i < filled} />
      ))}
    </div>
  )
}
