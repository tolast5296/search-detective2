import { detectTextDifferences } from '@renderer/logic/crossReference'

interface DiffHighlightProps {
  textA: string
  textB: string
  showDiff: boolean
}

export function DiffHighlight({ textA, textB, showDiff }: DiffHighlightProps): JSX.Element {
  if (!showDiff) {
    return <span>{textB}</span>
  }

  const segments = detectTextDifferences(textA, textB)

  return (
    <span>
      {segments.map((seg, i) =>
        seg.isDifferent ? (
          <span key={i} className="diff-highlight__mark">
            {seg.text}
          </span>
        ) : (
          <span key={i}>{seg.text}</span>
        ),
      )}
    </span>
  )
}
