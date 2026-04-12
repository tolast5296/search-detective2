# 状態管理

> **親文書:** [technical_design.md](../technical_design.md) §4
> **ステータス:** §4.0 方式選定 記入済み / §4.1-4.3 スキーマ詳細 記入済み
> **関連仕様:** [game_design_spec.md §3.3](../game_design_spec.md#33-ゲームフロー3フェーズ構成)（フェーズ構成）、[§3.5](../game_design_spec.md#35-インタラクティブ推理メカニクス)（推理メカニクス）、[CLAUDE.md](../../CLAUDE.md)「ゲーム状態管理」

### 4.0 方式選定（Task 4-3a）

> 対応タスク: [design_roadmap.md Task 4-3a](../design_roadmap.md#4-min-earlyフェーズ-3-2-完了後に並行着手)（4-min-early）
> 選定日: 2026-04-12
> スキーマ詳細は Task 4-3b で後続記入する。本セクションは技術選定と使用パターンのみ。

#### 4.0.1 選定結果

**採用方式: Zustand v5.x**（React 18+ 対応）

- ライセンス: MIT
- バンドルサイズ: 約 1.1 KB（minified + gzip）
- 外部依存: `zustand` パッケージ 1 つのみ
- メンテナ: pmndrs（React Three Fiber 等の開発チーム）

#### 4.0.2 比較表

以下の4方式を6観点で比較し、Zustand を採用した。

| 観点 | Context + useReducer | **Zustand** | Redux Toolkit | Jotai |
|------|---------------------|-------------|---------------|-------|
| 1. 学習コスト・保守コスト | ○ React標準APIのみ、外部依存ゼロ | **◎** APIが極小（create + useStore）。useStateの延長で直感的 | △ slice/thunk/selector等の概念が多い。設定ファイル量が多い | ○ atom/useAtomは簡潔 |
| 2. ゲーム進行状態の管理適性 | △ 複数Contextへの分割運用が煩雑。Provider入れ子が深くなる | **◎** 独立ストアを自由に作成可能。Provider不要 | ○ createSliceによるドメイン分離は明確 | △ atomが散在し状態全体の俯瞰が困難 |
| 3. Electron IPC連携 | △ dispatchがコンポーネントツリー内でしか呼べない | **◎** getState/setStateをコンポーネント外（IPCコールバック内）から直接呼べる | ○ createAsyncThunkで非同期処理可能だが設定量が多い | × コンポーネント外からのatom更新が不自然 |
| 4. DevTools・デバッグ容易性 | × タイムトラベルデバッグ不可 | **○** devtools middlewareでRedux DevTools Extensionに接続可能 | ◎ Redux DevToolsとの統合が最も成熟 | △ jotai-devtoolsの機能が限定的 |
| 5. セーブ/ロード相性 | ○ useReducerのstateはplain objectでシリアライズ可能 | **◎** getState()でスナップショット取得→JSON.stringify→setState()で丸ごと復元 | ○ store.getState()で取得可能 | × 全atomの列挙・一括シリアライズに自前の仕組みが必要 |
| 6. パフォーマンス | × Contextの値変更で購読コンポーネント全体が再レンダリング | **◎** セレクタで必要な値のみ購読。調査ボード・検索結果・仮説パネルが互いに干渉しない | ○ selectorで最適化可能 | ◎ atom単位の最も細かい粒度 |


#### 4.0.3 選定理由

**Zustand を採用する決定的理由は以下の3点:**

1. **セーブ/ロードとの相性**（最重要）: CLAUDE.md は「ゲーム状態は Renderer で管理し、セーブ時に IPC 経由でメインプロセスへ永続化する」と定めている。Zustand の `getState()` は plain object を返すため `JSON.stringify` で直接シリアライズでき、`setState()` で丸ごと復元できる。この「丸ごとシリアライズ→IPC送信→丸ごと復元」パターンが最もシンプルに実現できる。Jotai は atom が散在するため丸ごとシリアライズと根本的に非相性

2. **Electron IPC コールバックからの外部更新**: preload 経由の IPC コールバック（例: メインプロセスからのセーブデータ読み込み完了通知）内から `useGameStore.getState().loadSave(data)` のようにストアを直接更新できる。Context + useReducer では `dispatch` が React コンポーネントツリー内でしか利用できないため、IPC コールバックからの状態更新が不自然になる

3. **ソロインディー開発での学習・保守コスト**: API が `create()` と `useStore(selector)` の2つだけで、React の `useState` の延長として直感的に使える。Redux Toolkit の slice/thunk/selector/middleware の概念体系はソロインディー規模にはオーバースペック

**次点: Context + useReducer** — 外部依存ゼロの利点は大きいが、上記 (1)(2)(3) の弱点が本プロジェクトでは致命的。

**不採用: Redux Toolkit** — DevTools は最強だが、ボイラープレートと学習コストが本プロジェクト規模に見合わない。

**不採用: Jotai** — atom 粒度の再レンダリング最適化は優秀だが、「状態全体のシリアライズ」設計と根本的に相容れない。フェーズ遷移時に複数 atom の同時更新が必要になる点もリスク。


#### 4.0.4 ストア分割方針

状態の永続化要否とドメイン境界に基づき、3つの独立ストアに分割する。

| ストア | 配置先 | 責務 | セーブ対象 |
|-------|--------|------|-----------|
| **gameStore** | `src/renderer/stores/gameStore.ts` | ゲーム進行状態（フェーズ・選択履歴・発見フラグ）、推理メカニクス（調査ボード・仮説・照合・反論） | **対象** |
| **searchStore** | `src/renderer/stores/searchStore.ts` | 検索条件・検索結果・選択レコード | **対象** |
| **uiStore** | `src/renderer/stores/uiStore.ts` | ローディング・エラー・空状態・覗き込み演出・アイドルタイマー・ヒントシステム | **非対象**（transient） |

**分割の根拠:**

- **gameStore / searchStore の分離**: 検索操作は高頻度（キーストロークごとのフィルタリング）でセレクタ購読の粒度を分けたい。ゲーム進行状態は低頻度だが影響範囲が広い（フェーズ遷移で UI 全体が変わる）。独立ストアにすることで購読範囲を自然に分離できる
- **uiStore の分離**: ローディング状態やアイドルタイマーは一時的な表示制御であり、セーブ対象外。ゲーム状態とライフサイクルが異なるため独立管理する
- **ストア間連携**: `subscribeWithSelector` middleware で他ストアの変更を監視する。例: gameStore の `phase` 変更時に uiStore の覗き込み演出フラグを更新

**gameStore と [game_design_spec.md §3.3](../game_design_spec.md#33-ゲームフロー3フェーズ構成) / [§3.5](../game_design_spec.md#35-インタラクティブ推理メカニクス) の対応:**

| game_design_spec.md の状態要件 | 格納先ストア | 備考 |
|------|------|------|
| フェーズ管理（phase / subPhase / playerChoice） | gameStore | §3.3 の3フェーズ構成に対応 |
| isPlayerControlActive | gameStore | フェーズ3Aで false に切り替わる |
| 調査ボード（factCards / connections） | gameStore | §3.5.1 [MVP] |
| 仮説パネル（active / eliminated / locked） | gameStore | §3.5.2 [MVP] |
| 照合ビュー（テキスト対比） | gameStore | §3.5.3 [MVP] |
| 反論フェーズ（証拠突きつけ） | gameStore | §3.5.4 [MVP] |
| 探偵評価 | gameStore | §3.5.5 [Extended] |
| ヒントシステム | uiStore | §3.5.7 MVP は「相棒」モード固定 |
| 検索条件・検索結果 | searchStore | §3.1 コアメカニクス |

**ストア定義の骨格:**

各ストアは `create<State>()(devtools(subscribeWithSelector(...)))` パターンで定義する。`GameState` / `SearchState` / `UIState` の完全な型定義は [§4.1](#41-ゲーム進行状態)〜[§4.3](#43-ui状態) を参照。


#### 4.0.5 セーブ/ロード連携パターン

CLAUDE.md の「セーブデータの読み書きはメインプロセスでのみ行う」「ゲーム状態は Renderer で管理し、セーブ時に IPC 経由でメインプロセスへ永続化する」方針に基づく。

**セーブフロー:**

```
renderer                      preload (IPC)              main
────────                      ─────────────              ────
gameStore.getState()    ─┐
searchStore.getState()  ─┤
                         ├→ シリアライズ
                         └→ window.api.saveWrite() ──→ ファイル書き込み
```

**ロードフロー:**

```
main                          preload (IPC)              renderer
────                          ─────────────              ────────
ファイル読み込み ──→ window.api.saveRead() ──→ デシリアライズ
                                                  ├→ gameStore.setState()
                                                  └→ searchStore.setState()
```

- **uiStore はセーブ対象外**: ローディング状態・アイドルタイマー等の transient な状態はセーブに含めない。ロード時はデフォルト値で初期化される
- **バージョニング**: セーブデータに `version` フィールドを含め、スキーマ変更時のマイグレーションに対応する（セーブスキーマ詳細は [save_load.md](save_load.md) Task 4-5 で定義）

**コード概要:**

`saveGame()` は `getState()` で gameStore / searchStore のスナップショットを取得し `window.api.saveWrite()` で IPC 送信する。`loadGame()` は `window.api.saveRead()` で受信したデータを `setState()` で復元する。アクション関数は `JSON.stringify` で自動除外され、`setState` のマージ動作により上書きされない。セーブスキーマ・スロット方針・IPC 詳細は [save_load.md](save_load.md) を参照。


#### 4.0.6 IPC 連携パターン

Zustand の `getState()` / `setState()` はコンポーネント外から呼び出せるため、preload 経由の IPC コールバック内からストアを直接操作できる。これは Context + useReducer にない Zustand の重要な利点。

**パターン例:** IPC コールバック内から `useGameStore.setState(saveData.game)` で直接復元。コンポーネント内では `useGameStore((s) => s.investigationBoard.factCards)` のようにセレクタで必要な値のみ購読し、再レンダリングを最適化する。

- IPC チャンネル名の具体的定義は [ipc_design.md](ipc_design.md) Task 4-2 で定義する
- preload の `window.api` インターフェースも Task 4-2 で定義する


#### 4.0.7 CLAUDE.md 整合性確認

CLAUDE.md の技術制約と本選定の整合を以下に確認する。

| CLAUDE.md の制約 | 本選定での対応 | 整合 |
|-----------------|--------------|------|
| セーブデータの読み書きはメインプロセスでのみ行う | セーブ/ロードは IPC 経由。renderer 側は `getState()` でスナップショット取得→IPC 送信のみ | ✓ |
| ゲーム状態は Renderer で管理し、セーブ時に IPC 経由でメインプロセスへ永続化する | Zustand ストアは renderer プロセス内で動作。セーブ時に `getState()` → IPC → main | ✓ |
| contextIsolation: true を常に維持 | Zustand は renderer 内で完結し、preload/main プロセスに依存しない | ✓ |
| nodeIntegration: false を常に維持 | Zustand は純粋な JavaScript ライブラリで Node.js API を使用しない | ✓ |
| renderer から Node.js API に直接アクセスしない | ストアのアクション内から `window.api`（preload 経由）を呼ぶ設計。Node.js API への直接アクセスなし | ✓ |
| ゲーム内テキストはハードコードせず JSON から読み込む | テキストデータはストア外（`src/renderer/data/` の JSON）で管理。ストアは参照キーのみ保持 | ✓ |
| ゲームロジックは pure function として実装し単体テスト可能に | Zustand のアクション内ロジックを pure function として切り出し、ストアからは呼び出すのみ | ✓ |
| パスエイリアス `@renderer/` を使用 | ストアの import は `@renderer/stores/gameStore` 形式 | ✓ |

### 4.1 ゲーム進行状態

> 対応タスク: [design_roadmap.md Task 4-3b](../design_roadmap.md#4-min-coreフェーズ-3-主要タスク完了後に着手)（4-min-core）
> 参照: [game_design_spec.md §3.3](../game_design_spec.md#33-ゲームフロー3フェーズ構成)（フェーズ構成）、[§3.5](../game_design_spec.md#35-インタラクティブ推理メカニクス)（推理メカニクス）、[phase_transitions.md](../ui/phase_transitions.md)（フェーズ遷移）

gameStore はゲーム進行・推理メカニクスの全状態を保持する。**セーブ対象**。以下のサブインターフェースで構成する。

> **注記:** 仮説パネル・照合ビュー・反論フェーズ・探偵評価の型は、対応する UI 仕様書（[hypothesis_panel.md](../ui/hypothesis_panel.md) / [cross_reference_view.md](../ui/cross_reference_view.md) / [rebuttal_phase.md](../ui/rebuttal_phase.md) / [investigation_report.md](../ui/investigation_report.md)）がスタブ段階のため、[game_design_spec.md §3.5](../game_design_spec.md#35-インタラクティブ推理メカニクス) の記述に基づく合理的推測である。UI 仕様記入時（Task 3-9〜3-12）に見直しが必要になる可能性がある。

```typescript
// ===== フェーズ管理 =====
interface PhaseState {
  phase: 1 | 2 | 2.5 | 3
  subPhase: 'autonomous' | 'finalSearch' | 'ending' | null
  isPlayerControlActive: boolean       // フェーズ3A で false
  currentEpisode: 1 | 2 | 3 | 4 | 5
  playerChoice: 'dress' | 'refuse' | null  // フェーズ2.5 の着替え選択
}

// ===== エピソード進行 =====
interface EpisodeProgressState {
  discoveredRecordIds: string[]        // 検索結果に表示されたレコードの managementId
  viewedRecordIds: string[]            // レコード詳細を開いた managementId
  viewedForeshadowingIds: string[]     // 閲覧済み伏線 ID（B-xx / D-xx）
  autonomousStepsCompleted: 0 | 1 | 2 | 3  // フェーズ3A 自律行動の完了ステップ数
  playTimeSeconds: number              // プレイ時間（秒）
}

// ===== 調査ボード [MVP] =====
// 参照: investigation_board.md §2（事実カード）, §3（接続線）
interface FactCard {
  id: string                           // UUID
  category: 'date' | 'person' | 'classification' | 'claim' | 'status' | 'quote' | 'relation'
  value: string                        // 表示テキスト（最大3行）
  imageRef?: string                    // 画像ピン留め時のアセット参照（第4話意匠）
  sourceRecordId: string               // 出典の managementId（ノベル由来: 'novel:{ep}-{scene}'）
  sourceField: string                  // 出典フィールド名（例: 'applicant', 'filingDate'）
  position: { x: number; y: number }   // キャンバス座標（整数 px）
  isSelected: boolean                  // 選択中（照合ビュー起動・反論証拠提示に使用）
}

interface Connection {
  id: string                           // UUID
  fromCardId: string
  toCardId: string
  label: string                        // 接続線ラベル（最大20文字、空文字列可）
}

interface InvestigationBoardState {
  factCards: FactCard[]
  connections: Connection[]
  isReadOnly: boolean                  // フェーズ3A で true
  canvasScrollPosition: { x: number; y: number }
}

// ===== 仮説パネル [MVP] =====
// 参照: game_design_spec.md §3.5.2
interface HypothesisCard {
  id: string
  episodeId: number                    // 所属エピソード
  text: string                         // 仮説テキスト
  status: 'candidate' | 'locked' | 'eliminated'
  eliminatedByCardId?: string          // 消去に使用した事実カード ID
}

interface HypothesisState {
  hypotheses: HypothesisCard[]
  eliminatedStack: string[]            // 消去済み仮説 ID の時系列順
}

// ===== 照合ビュー [MVP: テキスト対比] =====
// 参照: game_design_spec.md §3.5.3
type JudgmentMark = '○' | '×' | '△' | null

interface CrossReferenceRow {
  fieldName: string                    // 対比フィールド名
  leftValue: string
  rightValue: string
  judgment: JudgmentMark               // プレイヤーの判定
}

interface CrossReferenceSession {
  mode: 'text'                         // MVP はテキスト対比のみ。Extended で 'visual' | 'timeline' 追加
  leftRecordId: string
  rightRecordId: string
  rows: CrossReferenceRow[]
}

interface CrossReferenceResultCard {
  id: string
  sessionMode: 'text'
  leftRecordId: string
  rightRecordId: string
  summary: string                      // 照合結果の要約（事実カード化時の value）
  rows: CrossReferenceRow[]            // 判定結果の永続記録
}

interface CrossReferenceState {
  activeSession: CrossReferenceSession | null
  completedResults: CrossReferenceResultCard[]
}

// ===== 反論フェーズ [MVP] =====
// 参照: game_design_spec.md §3.5.4
interface RebuttalState {
  npcClaimText: string                 // NPC の主張テキスト
  contradictionSegments: string[]      // 主張の分割セグメント（選択対象）
  selectedContradictionIndex: number | null
  evidenceTray: string[]               // 証拠セットの事実カード ID 配列
  wrongAttempts: number                // 誤答回数（3回でハイライト絞り込み）
}

// ===== 探偵評価 [Extended] =====
// 参照: game_design_spec.md §3.5.5
interface EvaluationMetrics {
  thoroughness: 1 | 2 | 3             // 徹底度: レコード閲覧率
  reasoning: 1 | 2 | 3                // 推理力: 消去・反論の正答率
  efficiency: 1 | 2 | 3               // 効率性: 検索回数
  curiosity: 1 | 2 | 3                // 好奇心: 自由検索・サブストーリー発見数
  recordsViewed: number
  totalRecords: number
  correctAnswers: number
  totalAttempts: number
  searchCount: number
  freeDiscoveries: number              // 自由検索で発見したサブストーリー数
}

// ===== ヒント =====
// MVP: 'partner' 固定。Extended で 3 モード選択 UI 追加（game_design_spec.md §3.5.7）
type HintMode = 'solo' | 'partner' | 'guided'

// ===== gameStore 全体 =====
interface GameState {
  phase: PhaseState
  progress: EpisodeProgressState
  investigationBoard: InvestigationBoardState
  hypotheses: HypothesisState
  crossReference: CrossReferenceState
  activeRebuttal: RebuttalState | null // エピソード内で反論フェーズ未到達なら null
  evaluation: EvaluationMetrics | null // [Extended] エピソード完了後に生成
  hintMode: HintMode
}
```

#### 4.1.1 フェーズ遷移の状態遷移表

[phase_transitions.md §0.2](../ui/phase_transitions.md#02-フェーズ遷移図) に基づく。第1〜4話は `1 → 2 → 3(ending)` の直線遷移。フェーズ 2.5〜3A は第5話固有。

| 遷移前 | トリガー | 遷移後 | 主な状態変更 |
|--------|---------|--------|------------|
| phase:1, sub:null | 真相の手がかり発見 | phase:2, sub:null | — |
| phase:2, sub:null | おっふ発動（第1〜4話） | phase:3, sub:'ending' | — |
| phase:2, sub:null | 正体発覚イベント（第5話） | phase:2.5, sub:null | — |
| phase:2.5, sub:null | B-04 クリック（着替え） | (偽エンド) | playerChoice:'dress' |
| phase:2.5, sub:null | 調査続行操作 | phase:3, sub:'autonomous' | playerChoice:'refuse', isPlayerControlActive:false |
| phase:3, sub:'autonomous' | 自律 3 ステップ完了 | phase:3, sub:'finalSearch' | isPlayerControlActive:true |
| phase:3, sub:'finalSearch' | 先行技術2件発見＋照合完了 | phase:3, sub:'ending' | — |
| phase:3, sub:'ending' | エンディング完了 | (終了) | 自動セーブ実行 |

#### 4.1.2 セーブ可否マトリクス

[phase_transitions.md §7.5](../ui/phase_transitions.md#75-セーブ制御) に基づく。

| phase | subPhase | セーブ可否 | 理由 |
|-------|----------|----------|------|
| 1 | null | **可** | いつでもセーブ可能 |
| 2 | null | **可** | いつでもセーブ可能 |
| 2.5 | null | **可** | 着替え選択の直前状態で保存 |
| 3 | 'autonomous' | **不可** | 自律行動中断は複雑。ステップ途中の復元が困難 |
| 3 | 'finalSearch' | **可** | いつでもセーブ可能 |
| 3 | 'ending' | **不可** | エンディング演出中断不可。完了時に自動セーブ |

この判定は純関数 `canSave(phase: PhaseState): boolean` として `src/renderer/logic/saveControl.ts` に実装し、UI のセーブボタン活性/非活性および [save_load.md](save_load.md) §1.2 のフェーズ制御に反映する。

### 4.2 検索状態

> 参照: [search_database_spec.md §1](../search_database_spec.md#1-データモデル)（データモデル）、[search_screens.md](../ui/search_screens.md)（検索画面）

searchStore は検索操作に関連する全状態を保持する。**セーブ対象**。[search_database_spec.md](../search_database_spec.md) の `BaseRecord` / `PatentRecord` / `TrademarkRecord` / `DesignRecord` 型と整合する。

```typescript
// ===== 検索条件 =====
// 参照: search_screens.md §2（検索フォーム）
type RecordType = 'all' | 'patent' | 'trademark' | 'design'
type RecordStatus = 'all' | 'examining' | 'registered' | 'rejected'
                  | 'expired' | 'withdrawn' | 'noRenewal'
type SortOrder = 'filingDate' | 'filingDateAsc' | 'registrationDate'

interface SearchForm {
  recordType: RecordType
  applicant: string                    // 部分一致検索
  keyword: string                      // スペース区切り AND 検索
  classificationCode: string           // IPC / ニース分類 / 意匠分類の前方一致
  dateRange: {
    from: string | null                // YYYY-MM-DD
    to: string | null                  // YYYY-MM-DD
  }
  status: RecordStatus
}

interface ValidationError {
  field: keyof SearchForm | 'dateRange.from' | 'dateRange.to'
  message: string                      // 日付逆転・空欄・分類コード形式エラー等
}

// ===== 検索結果 =====
// BaseRecord の表示用サブセット（一覧に必要なフィールドのみ）
interface ResultItem {
  managementId: string                 // search_database_spec.md §1.5 の管理 ID
  displayId: string                    // J-PlatPat 準拠の表示 ID
  type: 'patent' | 'trademark' | 'design'
  title: string                        // 発明名称 / 商標名 / 物品名
  applicant: string
  filingDate: string                   // YYYY-MM-DD
  status: string
}

// ===== 検索履歴 =====
// 参照: search_screens.md §5（検索履歴パネル）
interface HistoryItem {
  id: string                           // UUID
  executedAt: string                   // ISO 8601
  conditions: SearchForm               // 検索時の条件スナップショット
  hitCount: number
}

// ===== 選択レコード =====
// 型定義は search_database_spec.md §1.2-1.4 を参照。配置先: src/common/types/records.ts
type DetailRecord = PatentRecord | TrademarkRecord | DesignRecord

// ===== searchStore 全体 =====
interface SearchState {
  // 検索フォーム
  searchForm: SearchForm
  validationErrors: ValidationError[]
  // 検索結果
  results: ResultItem[]
  sortOrder: SortOrder                 // デフォルト: 'filingDate'（出願日降順）
  currentPage: number
  totalPages: number
  totalHits: number
  // 選択レコード
  selectedRecordId: string | null
  selectedRecord: DetailRecord | null
  activeTab: string                    // 'bibliography' | 'claims' | 'specification' | 'history' 等
  // 検索履歴（最大 50 件、新しいものが先頭。同一条件の連続実行は統合）
  searchHistory: HistoryItem[]
  isHistoryPanelOpen: boolean
}
```

**search_database_spec.md との整合:**

- `ResultItem` は `BaseRecord` の一覧表示用サブセット。配置先: `src/common/types/search.ts`
- `DetailRecord` は法域別レコード型のユニオン。配置先: `src/common/types/records.ts`（renderer / main 共有）
- `SearchForm.recordType` の `'all'` は全種別横断検索を意味する追加値（`BaseRecord.type` にはない）
- `SearchForm.status` は 7 択の選択肢（search_screens.md §2.2）。`BaseRecord.status` のより詳細な文字列値とは粒度が異なる

**セーブ対象の判断:** searchStore は全体がセーブ対象。`searchHistory` はゲーム体験の連続性に寄与し、ロード後に前の検索を再利用する操作がプレイヤーの利便性に直結する。`validationErrors` はフォーム値から動的に計算される一時データだが、セーブ後の復元でも害はなく除外コストのほうが高いため含める。

### 4.3 UI状態

> 参照: [design_system.md §4](../ui/design_system.md)（状態表現ルール）、[phase_transitions.md §0.1](../ui/phase_transitions.md#01-コンポーネント状態マトリクス)（コンポーネント状態マトリクス）

uiStore はローディング・エラー・覗き込み演出等の一時的な表示制御を管理する。**セーブ対象外**（transient state）。ロード時はデフォルト値で初期化され、gameStore の phase 変更に連動して自動更新される。

```typescript
// ===== 汎用 UI 状態 =====
interface ErrorState {
  message: string
  isRecoverable: boolean               // 回復可能なら「再試行」ボタン表示
}

interface EmptyState {
  type: 'noResults' | 'noSelection' | 'noCards'
  message: string
}

// ===== 覗き込み演出 =====
// 参照: phase_transitions.md §1.4, §2.4
interface PeekingEffect {
  voiceWaveform: boolean               // 音声波形インジケータ（24px 高さ）
  silhouette: boolean                  // 依頼人シルエット（opacity 15%, blur 8px）
  fingerShadow: boolean                // 指の影（フェーズ 2.5 のみ一瞬表示）
}

// ===== アイドルタイマー・ヒント =====
interface IdleTimer {
  lastInteractionAt: number            // Date.now() ベース
  currentHintLevel: number             // 0=なし, 1=独り言, 2=具体ヒント, 3=ハイライト絞り込み
}

interface HintDisplay {
  isVisible: boolean
  text: string
  type: 'idle' | 'wrongAnswer' | 'stuckDetection'
}

// ===== おっふ演出 =====
type OffuStage = 'O1' | 'O2' | 'O3' | null

// ===== uiStore 全体 =====
interface UIState {
  isLoading: boolean
  error: ErrorState | null
  emptyState: EmptyState | null
  peekingEffect: PeekingEffect
  idleTimer: IdleTimer
  hint: HintDisplay
  colorTone: 'default' | 'lavender' | 'whiteout' | 'morningCream' | 'eveningDusk'
  frameShadow: 'normal' | 'strong'     // フェーズ3A で 'strong'
  transitionState: 'idle' | 'transitioning'
  offuStage: OffuStage
}
```

#### 4.3.1 フェーズ連動ロジック

uiStore はセーブ対象外だが、gameStore の `phase` 変化に応じて初期値を適切に設定する必要がある。`subscribeWithSelector` middleware で gameStore.phase を監視し、以下のマッピングで連動する。

| phase | subPhase | peekingEffect | colorTone | frameShadow | offuStage |
|-------|----------|---------------|-----------|-------------|-----------|
| 1 | null | voice:✓ sil:✗ finger:✗ | default | normal | O1 |
| 2 | null | voice:✓ sil:✓ finger:✗ | default | normal | O2 |
| 2.5 | null | voice:✓ sil:✓ finger:✓ | lavender | normal | O2 |
| 3 | autonomous | voice:✗ sil:✗ finger:✗ | whiteout | strong | null |
| 3 | finalSearch | voice:✗ sil:✗ finger:✗ | default | normal | O2 |
| 3 | ending（真） | voice:✗ sil:✗ finger:✗ | morningCream | normal | O3 |
| 3 | ending（偽） | voice:✗ sil:✗ finger:✗ | eveningDusk | normal | null |

この連動は純関数 `deriveUIStateFromPhase(phase: PhaseState): Partial<UIState>` として `src/renderer/logic/phaseUIMapping.ts` に配置し、単体テスト可能にする。

ロード時は gameStore の `setState()` 完了後に `subscribeWithSelector` コールバックが発火し、uiStore が自動連動更新される。明示的な uiStore 復元は不要。

---

## 変更履歴

| 日付 | 変更内容 |
|------|---------|
| 2026-04-12 | §4.1〜§4.3 状態管理スキーマ詳細を追加（Task 4-3b）。gameStore: PhaseState / EpisodeProgressState / InvestigationBoardState / HypothesisState / CrossReferenceState / RebuttalState / EvaluationMetrics を定義。フェーズ遷移表・セーブ可否マトリクスを記載。searchStore: SearchForm / ResultItem / HistoryItem / SearchState を定義。uiStore: PeekingEffect / IdleTimer / HintDisplay / UIState を定義、フェーズ連動マッピング表を記載 |
| 2026-04-12 | §4.0 方式選定を追加（Task 4-3a）。React 状態管理方式として Zustand を採用。比較対象: Context+useReducer / Zustand / Redux Toolkit / Jotai。ストア分割方針（gameStore / searchStore / uiStore）、セーブ/ロード連携パターン、IPC連携パターン、CLAUDE.md 整合性確認を記載 |
| 2026-04-12 | technical_design.md からサブ文書として分離（ハブ+サブ文書化） |
