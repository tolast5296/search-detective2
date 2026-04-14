import { useMemo } from 'react'
import { useGameStore } from '@renderer/stores/gameStore'
import { Button } from '@renderer/components/common/Button'
import { StarRating } from '@renderer/components/layout/StarRating'
import { calculateRank, extractMissedClues } from '@renderer/logic/evaluation'
import type { EvaluationMetrics, HintMode } from '@common/game-types'
import type { Rank, MissedClue } from '@renderer/logic/evaluation'
import uiText from '@renderer/data/investigation-report-ui-text.json'
import './InvestigationReport.css'

interface InvestigationReportProps {
  allRecordLabels: Array<{ id: string; label: string }>
  episodeTitle: string
  onReplay: () => void
  onEpisodeSelect: () => void
}

const HINT_MODE_LABELS: Record<HintMode, string> = {
  solo: uiText.hintMode.solo,
  partner: uiText.hintMode.partner,
  guided: uiText.hintMode.guided,
  none: uiText.hintMode.none,
}

function formatAxisDescription(
  axis: 'thoroughness' | 'reasoning' | 'efficiency' | 'curiosity',
  metrics: EvaluationMetrics,
): string {
  switch (axis) {
    case 'thoroughness': {
      const rate =
        metrics.totalRecords > 0
          ? Math.round((metrics.recordsViewed / metrics.totalRecords) * 100)
          : 0
      return uiText.axisDescriptions.thoroughnessTemplate.replace('{rate}', String(rate))
    }
    case 'reasoning': {
      const rate =
        metrics.totalAttempts > 0
          ? Math.round((metrics.correctAnswers / metrics.totalAttempts) * 100)
          : 0
      return uiText.axisDescriptions.reasoningTemplate.replace('{rate}', String(rate))
    }
    case 'efficiency':
      return uiText.axisDescriptions.efficiencyTemplate.replace(
        '{count}',
        String(metrics.searchCount),
      )
    case 'curiosity':
      return uiText.axisDescriptions.curiosityTemplate.replace(
        '{count}',
        String(metrics.freeDiscoveries),
      )
  }
}

/**
 * 調査レポート画面（SC-RESULT-01 Extended版）
 * investigation_report.md §1.3 公文書スタイル
 */
export function InvestigationReport({
  allRecordLabels,
  episodeTitle,
  onReplay,
  onEpisodeSelect,
}: InvestigationReportProps): JSX.Element | null {
  const evaluation = useGameStore((s) => s.evaluation)
  const currentEpisode = useGameStore((s) => s.phase.currentEpisode)
  const hintMode = useGameStore((s) => s.hintMode)
  const viewedRecordIds = useGameStore((s) => s.progress.viewedRecordIds)

  const rank = useMemo<Rank | null>(
    () => (evaluation ? calculateRank(evaluation) : null),
    [evaluation],
  )

  const missedClues = useMemo<MissedClue[]>(
    () => (evaluation ? extractMissedClues(viewedRecordIds, allRecordLabels) : []),
    [evaluation, viewedRecordIds, allRecordLabels],
  )

  if (!evaluation || !rank) return null

  const axes = [
    { key: 'thoroughness' as const, stars: evaluation.thoroughness },
    { key: 'reasoning' as const, stars: evaluation.reasoning },
    { key: 'efficiency' as const, stars: evaluation.efficiency },
    { key: 'curiosity' as const, stars: evaluation.curiosity },
  ]

  const reportNumber = `${uiText.header.reportNumberPrefix}${String(currentEpisode).padStart(2, '0')}-001`

  return (
    <div
      className="investigation-report investigation-report--visible"
      role="main"
      aria-label="調査報告書"
    >
      <div className="investigation-report__content">
        {/* 公文書ヘッダー */}
        <header className="investigation-report__header">
          <h1 className="investigation-report__title">
            {uiText.header.title}
            {(hintMode === 'solo' || hintMode === 'none') && (
              <span
                className="investigation-report__badge"
                role="img"
                aria-label="名探偵バッジ取得"
              >
                {uiText.detectiveBadge}
              </span>
            )}
            {hintMode === 'guided' && (
              <span className="investigation-report__guided-label">※指導あり</span>
            )}
          </h1>
          <div className="investigation-report__meta">
            <span className="investigation-report__meta-line investigation-report__meta-line--mono">
              {reportNumber}
            </span>
            <span className="investigation-report__meta-line">{uiText.header.investigator}</span>
            <span className="investigation-report__meta-line">
              {uiText.header.case}: {episodeTitle}
            </span>
          </div>
        </header>

        {/* 4軸評価グリッド */}
        <div className="investigation-report__evaluation" role="table" aria-label="4軸評価">
          {axes.map((axis) => (
            <div key={axis.key} className="investigation-report__axis" role="row">
              <span className="investigation-report__axis-name">{uiText.axes[axis.key]}</span>
              <StarRating filled={axis.stars} label={uiText.axes[axis.key]} />
              <span className="investigation-report__axis-desc">
                {formatAxisDescription(axis.key, evaluation)}
              </span>
            </div>
          ))}
        </div>

        {/* 総合ランク */}
        <section className="investigation-report__rank-section">
          <div
            className={`investigation-report__rank-letter investigation-report__rank-letter--${rank}`}
            aria-live="polite"
          >
            {rank}
          </div>
          {rank === 'S' && (
            <span className="investigation-report__seal" role="img" aria-label="最高評価: 極">
              {uiText.sRankSeal}
            </span>
          )}
          <p className="investigation-report__rank-comment">「{uiText.rankComments[rank]}」</p>
        </section>

        {/* 見逃した手がかり */}
        <section className="investigation-report__missed">
          <h2 className="investigation-report__missed-title">{uiText.missedClues.sectionTitle}</h2>
          {missedClues.length > 0 ? (
            <>
              <p className="investigation-report__missed-count">
                {uiText.missedClues.countTemplate.replace('{count}', String(missedClues.length))}
              </p>
              <ul className="investigation-report__missed-list" role="list">
                {missedClues.map((clue) => (
                  <li
                    key={clue.recordId}
                    className="investigation-report__missed-item"
                    role="listitem"
                  >
                    📌 {clue.label} の {clue.maskedHint}
                  </li>
                ))}
              </ul>
              <p className="investigation-report__missed-motivation">
                {uiText.missedClues.replayMotivation}
              </p>
            </>
          ) : (
            <p className="investigation-report__missed-motivation">{uiText.missedClues.allFound}</p>
          )}
        </section>

        {/* ヒント段階 */}
        <section className="investigation-report__hint">
          <h2 className="investigation-report__hint-title">{uiText.hintMode.sectionTitle}</h2>
          <p className="investigation-report__hint-mode">{HINT_MODE_LABELS[hintMode]}</p>
        </section>

        {/* フッター */}
        <div className="investigation-report__footer">
          <Button variant="secondary" onClick={onReplay}>
            {uiText.footer.replay}
          </Button>
          <Button variant="primary" onClick={onEpisodeSelect}>
            {uiText.footer.episodeSelect}
          </Button>
        </div>
      </div>
    </div>
  )
}
