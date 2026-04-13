/**
 * SE（効果音）イベント定義
 *
 * asset_list.md §6 に準拠。MVPではファイルパスは全て null（スタブ）。
 * アセット追加時にパスマッピングを更新するだけで動作する設計。
 */

/** SE イベントID */
export const SE_EVENTS = {
  /** SE-01: 検索実行音（SearchForm送信時） */
  SEARCH_EXECUTE: 'SEARCH_EXECUTE',
  /** SE-02: 検索結果表示音（ResultList表示開始） */
  SEARCH_RESULT: 'SEARCH_RESULT',
  /** SE-03: レコード展開音（RecordDetail展開） */
  RECORD_EXPAND: 'RECORD_EXPAND',
  /** SE-04: ピン留め音（RecordContentピン留め） */
  PIN: 'PIN',
  /** SE-05: 事実カード配置音（BoardCanvasカード追加） */
  CARD_PLACE: 'CARD_PLACE',
  /** SE-06: 仮説消去音（EliminationOverlay赤×） */
  ELIMINATION: 'ELIMINATION',
  /** SE-07: 照合判定音（JudgmentIcon確定） */
  JUDGMENT: 'JUDGMENT',
  /** SE-08: 反論成功音（SuccessAnimationテキスト砕け） */
  REBUTTAL_SUCCESS: 'REBUTTAL_SUCCESS',
  /** SE-09: おっふO1音（ボイス+歪み） */
  OFU_BASIC: 'OFU_BASIC',
  /** SE-10: おっふO2音（O1+パルス） */
  OFU_ENHANCED: 'OFU_ENHANCED',
  /** SE-11: おっふO3音（O1+O2+中央フラッシュ） */
  OFU_CLIMAX: 'OFU_CLIMAX',
  /** SE-12: テキスト送り音（DialogueBoxテキスト進行） */
  TEXT_ADVANCE: 'TEXT_ADVANCE',
  /** SE-13: 選択肢決定音（ChoiceOverlay選択確定） */
  CHOICE_SELECT: 'CHOICE_SELECT',
  /** SE-14: 覗き込み検知音（PeekingEffects出現） */
  PEEKING_DETECT: 'PEEKING_DETECT',
  /** SE-15: ノベルパート開始音（NovelOverlay表示開始） */
  NOVEL_START: 'NOVEL_START',
  /** SE-16: セーブ/ロード確認音（SaveLoadModal操作確定） */
  SAVE_COMPLETE: 'SAVE_COMPLETE',
  /** SE-17: UI操作音（Button/IconButton汎用クリック） */
  BUTTON_CLICK: 'BUTTON_CLICK',
  /** SE-18: 調査レポート表示音（InvestigationReport表示開始） */
  REPORT_SHOW: 'REPORT_SHOW',
  /** SE-19: Sランク朱印押下音（RankDisplay Sランク演出） */
  RANK_S_STAMP: 'RANK_S_STAMP',
  /** SE-20: カード接続線生成音（ConnectionLine新規接続） */
  CONNECTION_CREATE: 'CONNECTION_CREATE',
} as const

export type SeEventId = (typeof SE_EVENTS)[keyof typeof SE_EVENTS]

/** SE定義: イベントIDからアセットファイルパスへのマッピング */
export interface SeDefinition {
  /** アセットファイルのパス（null = 未登録） */
  filePath: string | null
  /** デフォルト音量（0〜1.0） */
  defaultVolume: number
}

/**
 * SEファイルパスマッピング
 *
 * MVPでは全て null。アセット追加時にパスを設定する。
 */
export const SE_DEFINITIONS: Record<SeEventId, SeDefinition> = {
  [SE_EVENTS.SEARCH_EXECUTE]: { filePath: null, defaultVolume: 0.6 },
  [SE_EVENTS.SEARCH_RESULT]: { filePath: null, defaultVolume: 0.5 },
  [SE_EVENTS.RECORD_EXPAND]: { filePath: null, defaultVolume: 0.5 },
  [SE_EVENTS.PIN]: { filePath: null, defaultVolume: 0.7 },
  [SE_EVENTS.CARD_PLACE]: { filePath: null, defaultVolume: 0.6 },
  [SE_EVENTS.ELIMINATION]: { filePath: null, defaultVolume: 0.8 },
  [SE_EVENTS.JUDGMENT]: { filePath: null, defaultVolume: 0.6 },
  [SE_EVENTS.REBUTTAL_SUCCESS]: { filePath: null, defaultVolume: 0.9 },
  [SE_EVENTS.OFU_BASIC]: { filePath: null, defaultVolume: 1.0 },
  [SE_EVENTS.OFU_ENHANCED]: { filePath: null, defaultVolume: 1.0 },
  [SE_EVENTS.OFU_CLIMAX]: { filePath: null, defaultVolume: 1.0 },
  [SE_EVENTS.TEXT_ADVANCE]: { filePath: null, defaultVolume: 0.3 },
  [SE_EVENTS.CHOICE_SELECT]: { filePath: null, defaultVolume: 0.6 },
  [SE_EVENTS.PEEKING_DETECT]: { filePath: null, defaultVolume: 0.4 },
  [SE_EVENTS.NOVEL_START]: { filePath: null, defaultVolume: 0.5 },
  [SE_EVENTS.SAVE_COMPLETE]: { filePath: null, defaultVolume: 0.6 },
  [SE_EVENTS.BUTTON_CLICK]: { filePath: null, defaultVolume: 0.4 },
  [SE_EVENTS.REPORT_SHOW]: { filePath: null, defaultVolume: 0.5 },
  [SE_EVENTS.RANK_S_STAMP]: { filePath: null, defaultVolume: 0.9 },
  [SE_EVENTS.CONNECTION_CREATE]: { filePath: null, defaultVolume: 0.5 },
}
