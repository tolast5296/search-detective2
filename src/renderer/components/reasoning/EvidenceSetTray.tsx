import { useCallback, useState, useRef } from 'react'
import { FactCardMini } from '@renderer/components/common/FactCardMini'
import { Button } from '@renderer/components/common/Button'
import type { FactCard } from '@common/game-types'
import uiText from '@renderer/data/rebuttal-ui-text.json'

interface EvidenceSetTrayProps {
  cards: FactCard[]
  mode: 'single' | 'compound'
  onDrop: (factCardId: string) => { added: boolean; reason?: string }
  onRemove: (factCardId: string) => void
  onClear: () => void
  onSubmit: () => void
  isSubmitDisabled: boolean
}

export function EvidenceSetTray({
  cards,
  mode,
  onDrop,
  onRemove,
  onClear,
  onSubmit,
  isSubmitDisabled,
}: EvidenceSetTrayProps): JSX.Element {
  const maxCards = mode === 'single' ? 1 : 4
  const [isDragOver, setIsDragOver] = useState(false)
  const [duplicateFlashId, setDuplicateFlashId] = useState<string | null>(null)
  const flashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback(() => {
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragOver(false)

      const factCardId = e.dataTransfer.getData('text/factcard-id')
      if (!factCardId) return

      const result = onDrop(factCardId)
      if (!result.added && result.reason === 'duplicate') {
        // 重複時: 既存カードをフラッシュハイライト
        setDuplicateFlashId(factCardId)
        if (flashTimerRef.current) clearTimeout(flashTimerRef.current)
        flashTimerRef.current = setTimeout(() => setDuplicateFlashId(null), 400)
      }
    },
    [onDrop],
  )

  return (
    <div
      className="evidence-set-tray"
      role="list"
      aria-label={`証拠トレイ（最大${maxCards}枚）`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      style={{
        height: 80,
        backgroundColor: 'var(--color-bg-base, #F5EFE0)',
        borderTop: isDragOver
          ? '2px solid var(--color-accent-ai, #2E5077)'
          : 'var(--border-subtle, 1px solid rgba(26, 26, 46, 0.2))',
        padding: 'var(--space-3, 12px)',
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--space-2, 8px)',
        transition: 'border-color 160ms',
      }}
    >
      <div
        className="evidence-set-tray__cards"
        style={{
          display: 'flex',
          gap: 'var(--space-2, 8px)',
          flex: 1,
          alignItems: 'center',
          minWidth: 0,
        }}
      >
        {cards.length === 0 && (
          <span
            style={{
              color: 'var(--color-ink-secondary, #2B2F4A)',
              fontSize: 'var(--font-size-sm, 14px)',
              fontFamily: 'var(--font-gothic)',
              opacity: 0.6,
            }}
          >
            {uiText.evidenceTray.dropHint}
          </span>
        )}
        {cards.map((card) => (
          <div
            key={card.id}
            style={{
              outline:
                duplicateFlashId === card.id ? '2px solid var(--color-accent-ai, #2E5077)' : 'none',
              borderRadius: 'var(--radius-card, 4px)',
              animation: duplicateFlashId === card.id ? 'none' : undefined,
            }}
          >
            <FactCardMini card={card} onRemove={onRemove} />
          </div>
        ))}
      </div>
      <div
        className="evidence-set-tray__actions"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
          flexShrink: 0,
        }}
      >
        <Button
          variant="primary"
          onClick={onSubmit}
          disabled={isSubmitDisabled || cards.length === 0}
          aria-label={uiText.evidenceTray.submitButton}
        >
          {uiText.evidenceTray.submitButton}
        </Button>
        {cards.length > 0 && (
          <Button variant="ghost" onClick={onClear}>
            {uiText.evidenceTray.clearButton}
          </Button>
        )}
      </div>
    </div>
  )
}
