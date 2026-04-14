import { useState, useCallback, useMemo } from 'react'
import { useUiStore } from '@renderer/stores/uiStore'
import { useGameStore } from '@renderer/stores/gameStore'
import { useSearchStore } from '@renderer/stores/searchStore'
import { PeekingEffects } from '@renderer/components/layout/PeekingEffects'
import { PhaseTransitionManager } from '@renderer/components/layout/PhaseTransitionManager'
import { Toast } from '@renderer/components/common/Toast'
import { TitleScreen } from '@renderer/components/layout/TitleScreen'
import { EpisodeSelect } from '@renderer/components/layout/EpisodeSelect'
import { SaveLoadScreen } from '@renderer/components/layout/SaveLoadScreen'
import { SettingsPanel } from '@renderer/components/layout/SettingsPanel'
import { OfuAnimation } from '@renderer/components/layout/OfuAnimation'
import { EndingView } from '@renderer/components/novel/EndingView'
import { InvestigationReport } from '@renderer/components/layout/InvestigationReport'
import { GameScreen } from '@renderer/components/layout/GameScreen'
import type { EpisodeData } from '@common/ipc-types'

type AppScreen = 'title' | 'episode-select' | 'game'

interface AppShellProps {
  version: string
}

const FRAME_SHADOW_STYLES: Record<'normal' | 'strong', string> = {
  normal: 'inset 0 0 40px rgba(0, 0, 0, 0.06)',
  strong: 'inset 0 0 80px rgba(0, 0, 0, 0.25)',
}

/** MVP: 第1話のみ解放済み */
const UNLOCKED_EPISODES = new Set([1])

export function AppShell({ version }: AppShellProps): JSX.Element {
  const frameShadow = useUiStore((s) => s.frameShadow)
  const currentSceneId = useGameStore((s) => s.novel.currentSceneId)
  const evaluation = useGameStore((s) => s.evaluation)

  const [screen, setScreen] = useState<AppScreen>('title')
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [isSaveLoadOpen, setIsSaveLoadOpen] = useState(false)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [episodeData, setEpisodeData] = useState<EpisodeData | null>(null)

  const hasEpisodeStarted = currentSceneId !== null

  const allRecordLabels = useMemo(
    () => episodeData?.records.map((r) => ({ id: r.managementId, label: r.title })) ?? [],
    [episodeData],
  )

  const transitionTo = useCallback((target: AppScreen) => {
    setIsTransitioning(true)
    setTimeout(() => {
      setScreen(target)
      setIsTransitioning(false)
    }, 800) // --duration-deliberate
  }, [])

  const handleNewGame = useCallback(() => {
    setScreen('episode-select')
  }, [])

  const handleContinue = useCallback(() => {
    setIsSaveLoadOpen(true)
  }, [])

  const handleSettings = useCallback(() => {
    setIsSettingsOpen(true)
  }, [])

  const handleQuit = useCallback(() => {
    window.api.quit()
  }, [])

  const handleSelectEpisode = useCallback(
    (episodeNumber: number) => {
      const gameStore = useGameStore.getState()
      gameStore.resetEpisode(episodeNumber as 1 | 2 | 3 | 4 | 5)

      window.api.episodeLoad(episodeNumber).then((result) => {
        if (result.success) {
          const data = result.data
          useSearchStore.getState().setRecords(data.records)
          useGameStore.getState().loadScript(data.script)

          // メカニクスデータ初期化
          if (data.hypotheses && data.hypotheses.length > 0) {
            useGameStore.getState().initializeHypotheses(data.hypotheses)
          }

          setEpisodeData(data)
          useGameStore.getState().startSession()
          transitionTo('game')
        }
      })
    },
    [transitionTo],
  )

  const handleBackToTitle = useCallback(() => {
    setScreen('title')
  }, [])

  /** レポートからリプレイ */
  const handleReportReplay = useCallback(() => {
    const ep = useGameStore.getState().phase.currentEpisode
    useGameStore.getState().resetEpisode(ep)
    handleSelectEpisode(ep)
  }, [handleSelectEpisode])

  /** レポートからエピソード選択 */
  const handleReportEpisodeSelect = useCallback(() => {
    useGameStore.getState().resetEpisode(useGameStore.getState().phase.currentEpisode)
    setEpisodeData(null)
    setScreen('episode-select')
  }, [])

  const handleSaveLoadClose = useCallback(() => {
    setIsSaveLoadOpen(false)
    // ロード成功時はゲーム画面に遷移（episodeDataが未設定の場合は再取得）
    const gameState = useGameStore.getState()
    if (gameState.novel.currentSceneId !== null && screen === 'title') {
      if (!episodeData) {
        window.api.episodeLoad(gameState.phase.currentEpisode).then((result) => {
          if (result.success) {
            setEpisodeData(result.data)
            gameState.startSession()
            transitionTo('game')
          }
        })
      } else {
        transitionTo('game')
      }
    }
  }, [screen, transitionTo, episodeData])

  const renderScreen = (): JSX.Element => {
    // エピソードがロード済みでゲーム画面の場合
    if (screen === 'game' && hasEpisodeStarted && episodeData) {
      return (
        <GameScreen
          episodeData={episodeData}
          onOpenSaveLoad={() => setIsSaveLoadOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          version={version}
        />
      )
    }

    if (screen === 'episode-select') {
      return (
        <EpisodeSelect
          unlockedEpisodes={UNLOCKED_EPISODES}
          onSelectEpisode={handleSelectEpisode}
          onBack={handleBackToTitle}
        />
      )
    }

    // デフォルト: タイトル画面
    return (
      <TitleScreen
        onNewGame={handleNewGame}
        onContinue={handleContinue}
        onSettings={handleSettings}
        onQuit={handleQuit}
      />
    )
  }

  return (
    <div
      className="app-shell"
      style={{
        boxShadow: FRAME_SHADOW_STYLES[frameShadow],
        transition: 'box-shadow 400ms cubic-bezier(0.2, 0, 0, 1)',
        opacity: isTransitioning ? 0 : 1,
        transitionProperty: 'box-shadow, opacity',
        transitionDuration: '400ms, 800ms',
      }}
    >
      {renderScreen()}
      <SaveLoadScreen isOpen={isSaveLoadOpen} onClose={handleSaveLoadClose} />
      <SettingsPanel isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
      <PhaseTransitionManager />
      <PeekingEffects />
      <OfuAnimation />
      <EndingView />
      {evaluation && episodeData && (
        <InvestigationReport
          allRecordLabels={allRecordLabels}
          episodeTitle={episodeData.title}
          onReplay={handleReportReplay}
          onEpisodeSelect={handleReportEpisodeSelect}
        />
      )}
      <Toast />
    </div>
  )
}
