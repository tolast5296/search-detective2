import type { DialogueLine } from './types/novel'

/** フェーズ管理（state_management.md §4.1） */
export interface PhaseState {
  phase: 1 | 2 | 2.5 | 3
  subPhase: 'autonomous' | 'finalSearch' | 'ending' | null
  isPlayerControlActive: boolean
  currentEpisode: 1 | 2 | 3 | 4 | 5
  playerChoice: 'dress' | 'refuse' | null
}

/** エピソード進行（state_management.md §4.1） */
export interface EpisodeProgressState {
  discoveredRecordIds: string[]
  viewedRecordIds: string[]
  viewedForeshadowingIds: string[]
  autonomousStepsCompleted: 0 | 1 | 2 | 3
  playTimeSeconds: number
}

/** 事実カード（state_management.md §4.1） */
export interface FactCard {
  id: string
  category: 'date' | 'person' | 'classification' | 'claim' | 'status' | 'quote' | 'relation'
  value: string
  imageRef?: string
  sourceRecordId: string
  sourceField: string
  position: { x: number; y: number }
  isSelected: boolean
}

/** 接続線（state_management.md §4.1） */
export interface Connection {
  id: string
  fromCardId: string
  toCardId: string
  label: string
}

/** 調査ボード状態（state_management.md §4.1） */
export interface InvestigationBoardState {
  factCards: FactCard[]
  connections: Connection[]
  isReadOnly: boolean
  isCollapsed: boolean
  canvasScrollPosition: { x: number; y: number }
}

/** 仮説カード（state_management.md §4.1） */
export interface HypothesisCard {
  id: string
  episodeId: number
  text: string
  status: 'candidate' | 'locked' | 'eliminated'
  eliminatedByCardId?: string
  unlockCondition?: { requiredEvidenceIds: string[] }
}

/** 消去ペアリング定義（hypothesis_panel.md §3.1） */
export interface EliminationPairing {
  factCardRecordId: string
  factCardField: string
  hypothesisId: string
  feedbackText?: string
}

/** 仮説パネル状態（state_management.md §4.1） */
export interface HypothesisState {
  hypotheses: HypothesisCard[]
  eliminatedStack: string[]
  isDisabled: boolean
}

/** 照合判定マーク（state_management.md §4.1） */
export type JudgmentMark = '○' | '×' | '△' | null

/** 対比行の正解判定（cross_reference_view.md §1.9） */
export type ComparisonAnswer = 'match' | 'mismatch' | 'unknown'

/** 対比行定義（エピソードJSONで定義される正解データ構造） */
export interface ComparisonDefinition {
  id: string
  leftSourceLabel: string
  rightSourceLabel: string
  rows: ComparisonDefinitionRow[]
  resultCardTexts: string[]
  mode?: CrossReferenceMode
  timelineEvents?: TimelineEvent[]
  gapHighlights?: TimelineGapHighlight[]
  /** ビジュアル対比モード用の画像参照 */
  visualMode?: {
    leftImageRef: string
    rightImageRefs: string[]
  }
}

/** 対比行定義の各行 */
export interface ComparisonDefinitionRow {
  id: string
  fieldLabel: string
  valueA: string
  valueB: string
  correctAnswer: ComparisonAnswer
}

/** 照合ビューの対比行（プレイヤー操作用） */
export interface ComparisonRow {
  id: string
  fieldLabel: string
  valueA: string
  valueB: string
  correctAnswer: ComparisonAnswer
}

/** テキスト差分セグメント（cross_reference_view.md §2.5） */
export interface DiffSegment {
  text: string
  isDifferent: boolean
}

/** 行判定結果 */
export interface RowJudgment {
  rowId: string
  judgment: ComparisonAnswer
  isCorrect: boolean
}

/** 照合行（state_management.md §4.1） */
export interface CrossReferenceRow {
  fieldName: string
  leftValue: string
  rightValue: string
  judgment: JudgmentMark
}

/** タイムラインイベント（cross_reference_view.md §4.3） */
export interface TimelineEvent {
  id: string
  date: string
  dateValue: number
  label: string
  source: string
  subject: 'A' | 'B'
}

/** タイムライン空白期間ハイライト（cross_reference_view.md §4.3） */
export interface TimelineGapHighlight {
  startDateValue: number
  endDateValue: number
  label: string
}

/** 丸囲みアノテーション（cross_reference_view.md §3） */
export interface CircleAnnotation {
  id: string
  label: string
  cx: number
  cy: number
  rx: number
  ry: number
}

/** ビジュアル対比セッション固有データ（cross_reference_view.md §3） */
export interface VisualComparisonData {
  leftImageRef: string
  rightImageRefs: string[]
  currentRightIndex: number
  opacityPercent: number
  overlayMode: 'side-by-side' | 'overlay'
  annotations: CircleAnnotation[]
}

/** 照合モード */
export type CrossReferenceMode = 'text' | 'visual' | 'timeline'

/** 照合セッション（state_management.md §4.1） */
export interface CrossReferenceSession {
  mode: CrossReferenceMode
  leftRecordId: string
  rightRecordId: string
  rows: CrossReferenceRow[]
  visualData?: VisualComparisonData
  timelineEvents?: TimelineEvent[]
  gapHighlights?: TimelineGapHighlight[]
}

/** 照合結果カード（state_management.md §4.1） */
export interface CrossReferenceResultCard {
  id: string
  sessionMode: CrossReferenceMode
  leftRecordId: string
  rightRecordId: string
  summary: string
  rows: CrossReferenceRow[]
  annotations?: CircleAnnotation[]
}

/** 照合ビュー状態（state_management.md §4.1） */
export interface CrossReferenceState {
  activeSession: CrossReferenceSession | null
  completedResults: CrossReferenceResultCard[]
}

/** 反論フェーズ状態遷移（rebuttal_phase.md §1.4） */
export type RebuttalPhase =
  | 'idle'
  | 'npc-assertion'
  | 'claim-selection'
  | 'evidence-presentation'
  | 'judging'
  | 'success-animation'
  | 'wrong-feedback'
  | 'cooperative-expansion'
  | 'ofu-trigger'

/** 反論フェーズイベント（rebuttal_phase.md §1.4） */
export type RebuttalEvent =
  | 'story-trigger'
  | 'text-complete'
  | 'claim-selected'
  | 'evidence-presented'
  | 'correct'
  | 'wrong'
  | 'hint-confirmed'
  | 'animation-complete'

/** 矛盾候補ハイライト（rebuttal_phase.md §2） */
export interface ClaimHighlight {
  id: string
  text: string
  isCorrect: boolean
  isDisabled: boolean
}

/** 証拠要件定義（rebuttal_phase.md §2） */
export interface EvidenceRequirement {
  mode: 'single' | 'compound'
  requiredCardIds: string[]
  partialMatch?: boolean
}

/** ヒントレベル（rebuttal_phase.md §4-§5） */
export type HintLevel = 0 | 1 | 2 | 3

/** 反論フェーズ設定（エピソードJSONで定義） */
export interface RebuttalConfig {
  npcClaimText: string
  claims: ClaimHighlight[]
  evidenceRequirement: EvidenceRequirement
  hintTexts: string[]
  cooperativeText: string
}

/** 反論フェーズ状態（state_management.md §4.1） */
export interface RebuttalState {
  phase: RebuttalPhase
  npcClaimText: string
  claims: ClaimHighlight[]
  selectedClaimId: string | null
  evidenceTray: string[]
  evidenceRequirement: EvidenceRequirement
  wrongAttempts: number
  hintTexts: string[]
  cooperativeText: string
}

/** サブストーリー定義（search_database_spec.md §4） */
export interface SubStoryDef {
  id: string
  title: string
  participantRecordIds: string[]
  rewardText: string
}

/** 自由捜査状態（game_design_spec.md §3.5.6） */
export interface FreeInvestigationState {
  discoveredNoiseRecordIds: string[]
  subStoryProgress: Record<string, { discovered: number; total: number; isComplete: boolean }>
}

/** 事件簿タイムラインエントリ */
export interface EventLogEntry {
  id: string
  type: 'noise-record' | 'sub-story-complete'
  label: string
  discoveredAt: number
}

/** 探偵評価メトリクス [Extended]（state_management.md §4.1） */
export interface EvaluationMetrics {
  thoroughness: 1 | 2 | 3
  reasoning: 1 | 2 | 3
  efficiency: 1 | 2 | 3
  curiosity: 1 | 2 | 3
  recordsViewed: number
  totalRecords: number
  correctAnswers: number
  totalAttempts: number
  searchCount: number
  freeDiscoveries: number
}

/** エピソード解放・クリア進捗（セーブスロットとは独立した永続データ） */
export interface EpisodeUnlockProgress {
  unlockedEpisodes: number[]
  completedEpisodes: number[]
  bestRanks?: Record<number, string>
}

/** ヒントモード（state_management.md §4.1） */
export type HintMode = 'solo' | 'partner' | 'guided' | 'none'

/** ノベルパート状態（state_management.md §4.1） */
export interface NovelState {
  currentSceneId: string | null
  currentLineIndex: number
  isAutoMode: boolean
  dialogueHistory: DialogueLine[]
}

/** gameStore 全体型（state_management.md §4.1） */
export interface GameState {
  phase: PhaseState
  progress: EpisodeProgressState
  novel: NovelState
  investigationBoard: InvestigationBoardState
  hypotheses: HypothesisState
  crossReference: CrossReferenceState
  activeRebuttal: RebuttalState | null
  evaluation: EvaluationMetrics | null
  hintMode: HintMode
  freeInvestigation: FreeInvestigationState
  eventLog: EventLogEntry[]
  /** セッション開始時刻（transient: セーブ対象外） */
  sessionStartTime: number | null
}
