import { useCallback, useMemo } from 'react'
import { ClaimHighlight } from './ClaimHighlight'
import type { ClaimHighlightState } from './ClaimHighlight'
import type { ClaimHighlight as ClaimHighlightData } from '@common/game-types'
import uiText from '@renderer/data/rebuttal-ui-text.json'

interface NpcAssertionPanelProps {
  npcName: string
  claimText: string
  claims: ClaimHighlightData[]
  selectedClaimId: string | null
  correctClaimId: string
  showCorrectFeedback: boolean
  showWrongFeedback: boolean
  wrongClaimId: string | null
  onSelectClaim: (claimId: string) => void
}

export function NpcAssertionPanel({
  npcName,
  claimText,
  claims,
  selectedClaimId,
  correctClaimId,
  showCorrectFeedback,
  showWrongFeedback,
  wrongClaimId,
  onSelectClaim,
}: NpcAssertionPanelProps): JSX.Element {
  const getClaimState = useCallback(
    (claim: ClaimHighlightData): ClaimHighlightState => {
      if (showCorrectFeedback && claim.id === correctClaimId) return 'correct-selected'
      if (showWrongFeedback && claim.id === wrongClaimId) return 'wrong-selected'
      if (claim.id === selectedClaimId) return 'selected'
      return 'default'
    },
    [selectedClaimId, correctClaimId, showCorrectFeedback, showWrongFeedback, wrongClaimId],
  )

  // テキスト中の矛盾候補テキストを ClaimHighlight に置換して描画
  const renderedContent = useMemo(() => {
    if (claims.length === 0) return claimText

    // 矛盾候補をテキスト中から検索し、位置順にソートして置換
    const segments: Array<
      { type: 'text'; text: string } | { type: 'claim'; claim: ClaimHighlightData }
    > = []
    let remaining = claimText
    const sortedClaims = [...claims].sort((a, b) => {
      const posA = claimText.indexOf(a.text)
      const posB = claimText.indexOf(b.text)
      return posA - posB
    })

    for (const claim of sortedClaims) {
      const index = remaining.indexOf(claim.text)
      if (index === -1) continue
      if (index > 0) {
        segments.push({ type: 'text', text: remaining.slice(0, index) })
      }
      segments.push({ type: 'claim', claim })
      remaining = remaining.slice(index + claim.text.length)
    }
    if (remaining.length > 0) {
      segments.push({ type: 'text', text: remaining })
    }

    return segments.map((seg, i) => {
      if (seg.type === 'text') return <span key={i}>{seg.text}</span>
      return (
        <ClaimHighlight
          key={seg.claim.id}
          id={seg.claim.id}
          text={seg.claim.text}
          isDisabled={seg.claim.isDisabled}
          visualState={getClaimState(seg.claim)}
          onSelect={onSelectClaim}
        />
      )
    })
  }, [claimText, claims, getClaimState, onSelectClaim])

  return (
    <div
      className="npc-assertion-panel"
      role="document"
      aria-label={`${npcName}${uiText.npcPanel.labelPrefix}`}
      style={{
        backgroundColor: showCorrectFeedback
          ? 'rgba(122, 158, 84, 0.08)'
          : 'var(--color-bg-base-soft, #FAF6EA)',
        borderRadius: 'var(--radius-card, 4px)',
        padding: 'var(--space-4, 16px)',
        flex: 1,
        overflow: 'auto',
        transition: 'background-color 800ms',
      }}
    >
      <div
        className="npc-assertion-panel__label"
        style={{
          fontFamily: 'var(--font-gothic)',
          fontSize: 'var(--font-size-sm, 14px)',
          color: 'var(--color-ink-secondary, #2B2F4A)',
          marginBottom: 'var(--space-2, 8px)',
        }}
      >
        {npcName}
        {uiText.npcPanel.labelPrefix}
      </div>
      <div
        className="npc-assertion-panel__text"
        style={{
          fontFamily: 'var(--font-mincho)',
          fontSize: '18px',
          lineHeight: 1.7,
          color: 'var(--color-ink-primary, #1A1A2E)',
        }}
      >
        {renderedContent}
      </div>
    </div>
  )
}
