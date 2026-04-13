import { useCallback, useMemo } from 'react'
import { useGameStore } from '@renderer/stores/gameStore'
import { useUiStore } from '@renderer/stores/uiStore'
import { SearchPane } from '@renderer/components/search/SearchPane'
import { InvestigationBoard } from '@renderer/components/board/InvestigationBoard'
import { HypothesisPanel } from '@renderer/components/reasoning/HypothesisPanel'
import { CrossReferenceView } from '@renderer/components/reasoning/CrossReferenceView'
import { RebuttalView } from '@renderer/components/reasoning/RebuttalView'
import { NovelOverlay } from '@renderer/components/novel/NovelOverlay'
import { HintBubble } from '@renderer/components/common/HintBubble'
import { Button } from '@renderer/components/common/Button'
import { usePhaseTransition } from '@renderer/hooks/usePhaseTransition'
import type { EpisodeData } from '@common/ipc-types'
import uiText from '@renderer/data/game-screen-ui-text.json'

interface GameScreenProps {
  episodeData: EpisodeData
  onOpenSaveLoad: () => void
  onOpenSettings: () => void
  version: string
}

/**
 * ゲーム画面統合コンテナ
 *
 * M1〜M8の全コンポーネントを統合し、フェーズ・ゲーム状態に応じて
 * 適切な画面を表示する。
 */
export function GameScreen({
  episodeData,
  onOpenSaveLoad,
  onOpenSettings,
  version,
}: GameScreenProps): JSX.Element {
  const phase = useGameStore((s) => s.phase.phase)
  const subPhase = useGameStore((s) => s.phase.subPhase)
  const hasActiveSession = useGameStore((s) => s.crossReference.activeSession !== null)
  const hasActiveRebuttal = useGameStore((s) => s.activeRebuttal !== null)
  const hypotheses = useGameStore((s) => s.hypotheses.hypotheses)
  const resetIdleTimer = useUiStore((s) => s.resetIdleTimer)

  // フェーズ遷移フック
  usePhaseTransition(episodeData.script.phaseTransitionTriggers)

  // メカニクスデータ
  const correctPairings = useMemo(
    () => episodeData.eliminationPairings ?? [],
    [episodeData.eliminationPairings],
  )

  // ユーザー操作検知 → アイドルタイマーリセット
  const handleUserInteraction = useCallback(() => {
    resetIdleTimer()
  }, [resetIdleTimer])

  // メインビューポート: 照合ビュー > 反論ビュー > 検索画面
  const isSearchVisible = !hasActiveSession && !hasActiveRebuttal
  const showHypothesisPanel = hypotheses.length > 0

  // Phase 3 autonomous 時はヘッダー非表示
  const isAutonomous = phase === 3 && subPhase === 'autonomous'
  const isEnding = phase === 3 && subPhase === 'ending'
  const showHeader = !isAutonomous && !isEnding

  return (
    <div
      className="game-screen"
      onClick={handleUserInteraction}
      onKeyDown={handleUserInteraction}
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        opacity: isAutonomous ? undefined : 1,
        transition: 'opacity 800ms cubic-bezier(0.2, 0, 0, 1)',
      }}
    >
      {/* ヘッダー */}
      {showHeader && (
        <header
          className="game-screen__header"
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '8px 16px',
            borderBottom: '1px solid rgba(26, 26, 46, 0.12)',
            backgroundColor: 'var(--color-bg-base-soft, #FAF8F4)',
            gap: 8,
          }}
        >
          <h1 style={{ fontSize: 14, fontWeight: 600, margin: 0, flex: 1 }}>{episodeData.title}</h1>
          <Button variant="ghost" onClick={onOpenSaveLoad}>
            {uiText.header.save}
          </Button>
          <Button variant="ghost" onClick={onOpenSettings}>
            {uiText.header.settings}
          </Button>
        </header>
      )}

      {/* メインコンテンツ: ビューポート + 調査ボード */}
      <div
        className="game-screen__body"
        style={{
          display: 'flex',
          flex: 1,
          minHeight: 0,
          position: 'relative',
        }}
      >
        {/* メインビューポート */}
        <div
          className="game-screen__viewport"
          style={{
            flex: 1,
            minWidth: 0,
            overflow: 'hidden',
            position: 'relative',
            transition: 'opacity 300ms ease',
          }}
        >
          <SearchPane visible={isSearchVisible} />
          {hasActiveSession && <CrossReferenceView />}
          {hasActiveRebuttal && <RebuttalView />}
        </div>

        {/* 調査ボード（右パネル） */}
        {!isEnding && <InvestigationBoard />}
      </div>

      {/* 仮説パネル（下部） */}
      {showHypothesisPanel && !isEnding && <HypothesisPanel correctPairings={correctPairings} />}

      {/* ノベルオーバーレイ */}
      <NovelOverlay />

      {/* ヒント */}
      <HintBubble />

      {/* フッター（バージョン情報） */}
      {showHeader && (
        <footer
          className="game-screen__footer"
          style={{
            padding: '4px 16px',
            fontSize: 11,
            color: 'rgba(26, 26, 46, 0.4)',
            textAlign: 'right',
            borderTop: '1px solid rgba(26, 26, 46, 0.06)',
          }}
        >
          v{version}
        </footer>
      )}
    </div>
  )
}
