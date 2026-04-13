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

/** 照合セッション（state_management.md §4.1） */
export interface CrossReferenceSession {
  mode: 'text'
  leftRecordId: string
  rightRecordId: string
  rows: CrossReferenceRow[]
}

/** 照合結果カード（state_management.md §4.1） */
export interface CrossReferenceResultCard {
  id: string
  sessionMode: 'text'
  leftRecordId: string
  rightRecordId: string
  summary: string
  rows: CrossReferenceRow[]
}

/** 照合ビュー状態（state_management.md §4.1） */
export interface CrossReferenceState {
  activeSession: CrossReferenceSession | null
  completedResults: CrossReferenceResultCard[]
}

/** 反論フェーズ状態（state_management.md §4.1） */
export interface RebuttalState {
  npcClaimText: string
  contradictionSegments: string[]
  selectedContradictionIndex: number | null
  evidenceTray: string[]
  wrongAttempts: number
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

/** ヒントモード（state_management.md §4.1） */
export type HintMode = 'solo' | 'partner' | 'guided'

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
}
