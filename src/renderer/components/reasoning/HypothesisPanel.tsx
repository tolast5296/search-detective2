import { useCallback, useMemo, useState, useRef } from 'react'
import { useGameStore } from '@renderer/stores/gameStore'
import { useUiStore } from '@renderer/stores/uiStore'
import type { EliminationPairing } from '@common/game-types'
import { calculateSurvivingScale, isTruthConfirmed } from '@renderer/logic/hypothesisElimination'
import { HypothesisCard } from '@renderer/components/reasoning/HypothesisCard'
import type { HypothesisCardStatus } from '@renderer/components/reasoning/HypothesisCard'
import { EliminationStack } from '@renderer/components/reasoning/EliminationStack'
import { EliminationOverlay } from '@renderer/components/reasoning/EliminationOverlay'
import uiText from '@renderer/data/hypothesis-ui-text.json'

interface HypothesisPanelProps {
  correctPairings: EliminationPairing[]
}

export function HypothesisPanel({ correctPairings }: HypothesisPanelProps): JSX.Element | null {
  const hypotheses = useGameStore((s) => s.hypotheses.hypotheses)
  const eliminatedStack = useGameStore((s) => s.hypotheses.eliminatedStack)
  const isDisabled = useGameStore((s) => s.hypotheses.isDisabled)
  const factCards = useGameStore((s) => s.investigationBoard.factCards)
  const eliminateHypothesis = useGameStore((s) => s.eliminateHypothesis)
  const showToast = useUiStore((s) => s.showToast)

  const [dropTargetId, setDropTargetId] = useState<string | null>(null)
  const [eliminatingId, setEliminatingId] = useState<string | null>(null)
  const [shakingId, setShakingId] = useState<string | null>(null)
  const [liveMessage, setLiveMessage] = useState('')
  const shakingTimerRef = useRef<ReturnType<typeof setTimeout>>()

  const truthResult = useMemo(() => isTruthConfirmed(hypotheses), [hypotheses])
  const totalCount = hypotheses.length
  const remainingCount = hypotheses.filter((h) => h.status === 'candidate').length

  const eliminatedEntries = useMemo(() => {
    return eliminatedStack.map((id) => {
      const hyp = hypotheses.find((h) => h.id === id)
      const factCard = hyp?.eliminatedByCardId
        ? factCards.find((c) => c.id === hyp.eliminatedByCardId)
        : undefined
      return {
        hypothesis: hyp ?? { id, episodeId: 0, text: '', status: 'eliminated' as const },
        factCardValue: factCard?.value,
      }
    })
  }, [eliminatedStack, hypotheses, factCards])

  const handleDragEnter = useCallback((hypothesisId: string) => {
    setDropTargetId(hypothesisId)
  }, [])

  const handleDragLeave = useCallback(() => {
    setDropTargetId(null)
  }, [])

  const handleDrop = useCallback(
    (hypothesisId: string) => {
      setDropTargetId(null)

      const selectedCard = factCards.find((c) => c.isSelected)
      if (!selectedCard) return

      const result = eliminateHypothesis(hypothesisId, selectedCard.id, correctPairings)

      if (result.eliminated) {
        setEliminatingId(hypothesisId)
      } else if (result.reason === 'wrong_pairing') {
        setShakingId(hypothesisId)
        clearTimeout(shakingTimerRef.current)
        shakingTimerRef.current = setTimeout(() => setShakingId(null), 320)
        showToast(uiText.elimination.wrongPairingHint, 3000)
      }
    },
    [factCards, eliminateHypothesis, correctPairings, showToast],
  )

  const handleEliminationComplete = useCallback(() => {
    const eliminatedHyp = hypotheses.find((h) => h.id === eliminatingId)
    setEliminatingId(null)

    if (eliminatedHyp) {
      setLiveMessage(
        `${uiText.card.hypothesisPrefix}${eliminatedHyp.text}${uiText.liveRegion.eliminated}`,
      )
    }

    const updatedHypotheses = useGameStore.getState().hypotheses.hypotheses
    const truth = isTruthConfirmed(updatedHypotheses)
    if (truth.confirmed && truth.truthHypothesis) {
      setLiveMessage(`${uiText.liveRegion.truthConfirmed}: ${truth.truthHypothesis.text}`)
      showToast(uiText.toast.truthConfirmed, 5000)
    }
  }, [eliminatingId, hypotheses, showToast])

  const getDisplayStatus = useCallback(
    (card: { id: string; status: string }): HypothesisCardStatus => {
      if (isDisabled) return 'disabled'
      if (card.id === eliminatingId) return 'eliminating'
      if (card.id === dropTargetId && card.status === 'candidate') return 'drop-target'
      if (card.status === 'eliminated') return 'eliminated'
      if (card.status === 'locked') return 'locked'
      if (truthResult.confirmed && truthResult.truthHypothesis?.id === card.id) return 'surviving'
      return 'candidate'
    },
    [isDisabled, eliminatingId, dropTargetId, truthResult],
  )

  if (hypotheses.length === 0) return null

  const visibleCards = hypotheses.filter((h) => h.status !== 'eliminated')

  return (
    <div
      className="hypothesis-panel"
      role="list"
      aria-label={uiText.panel.ariaLabel}
      aria-disabled={isDisabled || undefined}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        width: '100%',
        height: 120,
        padding: '24px 32px',
        backgroundColor: 'var(--color-bg-base, #F5EFE0)',
        borderTop: '1px solid rgba(26, 26, 46, 0.2)',
        zIndex: 10,
        cursor: isDisabled ? 'not-allowed' : 'default',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          flex: 1,
        }}
      >
        {visibleCards.map((card) => {
          const displayStatus = getDisplayStatus(card)
          const cardIndex = hypotheses.indexOf(card)
          const scale = calculateSurvivingScale(totalCount, remainingCount)

          return (
            <div key={card.id} style={{ position: 'relative' }}>
              <HypothesisCard
                card={card}
                index={cardIndex}
                displayStatus={shakingId === card.id ? 'candidate' : displayStatus}
                scale={
                  displayStatus === 'surviving'
                    ? scale
                    : displayStatus === 'candidate'
                      ? calculateSurvivingScale(totalCount, remainingCount)
                      : 1
                }
                isSurvivor={truthResult.confirmed && truthResult.truthHypothesis?.id === card.id}
                onDrop={handleDrop}
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
              />
              <EliminationOverlay
                isActive={eliminatingId === card.id}
                onComplete={handleEliminationComplete}
              />
              {shakingId === card.id && (
                <style>{`
                  @keyframes hypothesis-shake {
                    0%, 100% { transform: translateX(0); }
                    25% { transform: translateX(-3px); }
                    75% { transform: translateX(3px); }
                  }
                `}</style>
              )}
              {shakingId === card.id && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    animation: 'hypothesis-shake 160ms ease-in-out 2',
                    pointerEvents: 'none',
                  }}
                  aria-hidden="true"
                />
              )}
            </div>
          )
        })}
      </div>

      <EliminationStack eliminatedEntries={eliminatedEntries} />

      <div
        aria-live="polite"
        aria-atomic="true"
        style={{ position: 'absolute', left: -9999, width: 1, height: 1, overflow: 'hidden' }}
      >
        {liveMessage}
      </div>
    </div>
  )
}
