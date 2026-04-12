# コンポーネント設計

> [ui_spec.md](../ui_spec.md) のサブ文書。
> 担当範囲: 全画面のReactコンポーネントツリー、props、状態
> 対応タスク: 3-6（[design_roadmap.md](../design_roadmap.md#フェーズ-3-ui仕様書)）
> ステータス: 記入済み（2026-04-12 初版記入）

## 関連仕様

- [CLAUDE.md「コードスタイル」](../../CLAUDE.md) — 関数コンポーネント+hooks必須、パスエイリアス使用
- [CLAUDE.md「Electronセキュリティ」](../../CLAUDE.md) — preload経由のIPC通信
- [親文書 §1.2 全画面リスト](../ui_spec.md#12-全画面リスト) — 各画面の暫定コンポーネント名
- [design_system.md §3](design_system.md#3-共通コンポーネント仕様) — 共通コンポーネント仕様
- [state_management.md §4](../tech/state_management.md) — Zustand ストア設計（gameStore / searchStore / uiStore）
- [ipc_design.md §6](../tech/ipc_design.md) — Preload API インターフェース
- [phase_transitions.md §0.1](phase_transitions.md#01-コンポーネント状態マトリクス) — フェーズ別コンポーネント活性/非活性の正本

## 1. コンポーネントツリー

### 1.1 全体階層

```
App
├── AppShell                          # グローバルレイアウト骨格（design_system.md §2）
│   ├── Header                        # SC-META-01 ヘッダー（z=20, 64px）
│   │   ├── Logo                      # 九十九屋ロゴ
│   │   ├── EpisodeTitle              # エピソード名表示
│   │   └── SystemMenu                # 設定・セーブ・ロードアクセス
│   │
│   ├── MainContent                   # メインビューポート + 調査ボードの2カラム
│   │   ├── MainViewport              # 左カラム（60-70%）
│   │   │   ├── SearchPane            # 検索パート（フェーズ1-3B）
│   │   │   │   ├── RequestText       # SC-META-02 依頼テキスト
│   │   │   │   ├── SearchForm        # SC-SEARCH-01 検索フォーム
│   │   │   │   ├── ResultList        # SC-SEARCH-02 検索結果一覧
│   │   │   │   │   └── ResultRow     # 結果1行
│   │   │   │   ├── RecordDetail      # SC-SEARCH-03/04/05 レコード詳細
│   │   │   │   │   ├── TabBar        # タブ切替
│   │   │   │   │   └── RecordContent # 法域別コンテンツ
│   │   │   │   └── HistoryPanel      # SC-SEARCH-06 検索履歴ドロワー
│   │   │   │
│   │   │   ├── NovelOverlay          # ノベルパート（フェーズ遷移時にオーバーレイ表示）
│   │   │   │   ├── DialogueBox       # SC-STORY-01 台詞ボックス
│   │   │   │   ├── CharacterSprite   # キャラクター立ち絵
│   │   │   │   └── ChoiceOverlay     # SC-STORY-02 選択肢
│   │   │   │
│   │   │   └── ReasoningOverlay      # 推理メカニクス（メインビューポート上にオーバーレイ）
│   │   │       ├── CrossReferenceView # SC-REASON-03/04/05 照合ビュー
│   │   │       ├── RebuttalView      # SC-REASON-06 反論フェーズ
│   │   │       └── InvestigationReport # SC-RESULT-01 調査レポート
│   │   │
│   │   └── InvestigationBoard        # 右カラム（30-40%）SC-REASON-01
│   │       ├── BoardHeader           # ボードヘッダー（カード数・折りたたみ）
│   │       ├── BoardCanvas           # 事実カード配置キャンバス
│   │       │   ├── FactCard          # 事実カード（7色分類）
│   │       │   └── ConnectionLine    # 接続線
│   │       ├── ToolBar               # 整列・自動配置ツール
│   │       └── HypothesisPanel       # SC-REASON-02 仮説パネル（ボード下部）
│   │           ├── HypothesisCard    # 仮説カード
│   │           └── EliminationStack  # 消去済みスタック
│   │
│   └── Footer                        # SC-META-03 フッター（40px 装丁帯）
│
├── ModalLayer                        # モーダル・ダイアログ層（z=50）
│   ├── SaveLoadModal                 # セーブ/ロード画面
│   ├── SettingsModal                 # 設定画面
│   └── ConfirmDialog                 # 確認ダイアログ
│
├── ToastContainer                    # トースト通知層（z=40）
│
└── PeekingEffects                    # 覗き込み演出層（z=60）
    ├── VoiceWaveform                 # 音声波形（フェーズ1〜）
    ├── SilhouetteOverlay             # シルエット（フェーズ2〜）
    └── FingerShadow                  # 指の影（フェーズ2.5〜）
```

### 1.2 ルーティング方針

本アプリはElectronデスクトップアプリであり、URL遷移ではなくフェーズ状態による表示切替を採用する。`gameStore.phase` の値に基づいて `MainViewport` 内の表示コンテンツを切り替える。

```typescript
// 擬似コード: MainViewport の表示切替
function MainViewport() {
  const phase = useGameStore(s => s.phase)
  const activeOverlay = useUIStore(s => s.activeOverlay)

  return (
    <div className="main-viewport">
      {/* 検索パートは常にマウントし、表示/非表示で制御 */}
      <SearchPane visible={phase.isPlayerControlActive} />

      {/* オーバーレイは排他表示 */}
      {activeOverlay === 'novel' && <NovelOverlay />}
      {activeOverlay === 'crossReference' && <CrossReferenceView />}
      {activeOverlay === 'rebuttal' && <RebuttalView />}
      {activeOverlay === 'report' && <InvestigationReport />}
    </div>
  )
}
```


## 2. 共通コンポーネント

> 配置先: `src/renderer/components/common/`
> 正本: [design_system.md §3](design_system.md#3-共通コンポーネント仕様)

複数画面で再利用するコンポーネント。design_system.md §3 で定義済みのデザイントークン・サイズ・バリアント仕様に準拠する。

### 2.1 フォーム系

| コンポーネント | props | 用途 |
|--------------|-------|------|
| `Button` | `variant: 'primary' \| 'secondary' \| 'ghost' \| 'destructive'`, `onClick`, `disabled`, `type` | アクションボタン全般 |
| `TextInput` | `value`, `onChange`, `placeholder`, `disabled`, `aria-label`, `error?` | 単行テキスト入力 |
| `DateInput` | `value`, `onChange`, `placeholder` | 日付入力（YYYY-MM-DD） |
| `Select` | `value`, `onChange`, `options: {value, label}[]`, `disabled` | ドロップダウン選択 |
| `Checkbox` | `checked`, `onChange`, `label` | チェックボックス |
| `Radio` | `name`, `value`, `checked`, `onChange`, `label` | ラジオボタン |
| `Textarea` | `value`, `onChange`, `placeholder`, `rows?` | 複数行入力 |

### 2.2 表示系

| コンポーネント | props | 用途 |
|--------------|-------|------|
| `Badge` | `variant: 'info' \| 'success' \| 'warning' \| 'error'`, `text` | ステータスラベル |
| `Tag` | `text`, `onRemove?`, `color?` | キーワード・分類タグ |
| `Tooltip` | `content`, `delay?`, `children` | ホバー時ツールチップ |
| `Separator` | `orientation?: 'horizontal' \| 'vertical'` | 区切り線 |
| `Breadcrumb` | `items: {label, onClick?}[]` | パンくずリスト |
| `IconButton` | `icon`, `onClick`, `disabled`, `aria-label` | アイコンボタン（📌・×・開閉等） |

### 2.3 フィードバック系

| コンポーネント | props | 用途 |
|--------------|-------|------|
| `Spinner` | `size?: 'sm' \| 'md' \| 'lg'` | ローディングスピナー |
| `Skeleton` | `count?`, `height?` | プレースホルダ |
| `Toast` | `message`, `type: 'info' \| 'success' \| 'error'`, `duration?` | トースト通知 |
| `Modal` | `isOpen`, `onClose`, `title`, `children`, `footer?` | モーダルダイアログ |

### 2.4 ゲーム固有共通

| コンポーネント | props | 用途 |
|--------------|-------|------|
| `FactCard` | `card: FactCardData`, `isSelected`, `isDragging?`, `onSelect`, `onDelete?`, `variant?: 'full' \| 'mini'` | 事実カード（調査ボード・反論トレイ共用）。7色分類（[investigation_board.md §2](investigation_board.md#2-事実カードfactcard)） |
| `HypothesisCard` | `card: HypothesisCardData`, `status: 'candidate' \| 'locked' \| 'eliminated' \| 'surviving'`, `onDrop?` | 仮説カード |
| `RecordCard` | `record: ResultItem`, `isSelected`, `onClick` | 検索結果サマリ行 |
| `ConnectionLine` | `from: Point`, `to: Point`, `label?`, `isSelected?` | 事実カード間接続線 |


## 3. 画面別コンポーネント

### 3.1 検索画面群（`src/renderer/components/search/`）

> 正本: [search_screens.md](search_screens.md)

| コンポーネント | 画面ID | props | 責務 |
|--------------|--------|-------|------|
| `SearchPane` | — | `visible` | 検索パート全体コンテナ。フェーズに応じた表示/非表示制御 |
| `RequestText` | SC-META-02 | `text`, `phase` | 依頼テキスト表示。フェーズ3Aで消失アニメーション |
| `SearchForm` | SC-SEARCH-01 | `form: SearchFormData`, `onSubmit`, `onClear`, `validationErrors`, `disabled` | 検索フォーム。フィールド指定型（出願人/キーワード/分類/日付/状態） |
| `ResultList` | SC-SEARCH-02 | `results: ResultItem[]`, `selectedId`, `onSelect`, `sortOrder`, `onSortChange`, `isLoading`, `isEmpty` | 検索結果一覧コンテナ |
| `ResultRow` | — | `record: ResultItem`, `isSelected`, `onClick`, `hasPinnedFields?` | 結果一覧の1行。ピン留め済みフィールドのバッジ表示 |
| `RecordDetail` | SC-SEARCH-03/04/05 | `record: DetailRecord`, `activeTab`, `onTabChange`, `onPin` | レコード詳細。法域別タブ構成 |
| `TabBar` | — | `tabs: {id, label, disabled?}[]`, `activeTab`, `onTabChange` | レコード詳細のタブ切替 |
| `RecordContent` | — | `record: DetailRecord`, `tab`, `onPin`, `pinnedFields` | タブ内コンテンツ（書誌/クレーム/明細書/経過情報 等） |
| `HistoryPanel` | SC-SEARCH-06 | `isOpen`, `onClose`, `history: HistoryItem[]`, `onReexecute`, `onEditForm` | 検索履歴ドロワー |

### 3.2 調査ボード（`src/renderer/components/investigation-board/`）

> 正本: [investigation_board.md](investigation_board.md)

| コンポーネント | 画面ID | props | 責務 |
|--------------|--------|-------|------|
| `InvestigationBoard` | SC-REASON-01 | `isCollapsed`, `onToggle` | 右カラム全体。折りたたみ可。storeから状態取得 |
| `BoardHeader` | — | `cardCount`, `isCollapsed`, `onToggle`, `isReadOnly` | ヘッダー。カード数バッジ、折りたたみボタン |
| `BoardCanvas` | — | `onCardDragEnd`, `onCardSelect`, `onConnectionCreate` | キャンバス。ドラッグ配置・パン・ズーム |
| `ToolBar` | — | `onAlign`, `onAutoLayout`, `onClearConnections`, `disabled` | 整列・自動配置・接続クリアツール |

### 3.3 仮説パネル（`src/renderer/components/hypothesis/`）

> 正本: [hypothesis_panel.md](hypothesis_panel.md)

| コンポーネント | 画面ID | props | 責務 |
|--------------|--------|-------|------|
| `HypothesisPanel` | SC-REASON-02 | `isExpanded`, `onToggle` | パネル全体。調査ボード下部に水平配置 |
| `EliminationStack` | — | `count`, `onExpand` | 消去済みカードの折りたたみスタック |
| `EliminationOverlay` | — | `isAnimating`, `onComplete` | 赤×マーク消去アニメーション |

### 3.4 照合ビュー（`src/renderer/components/cross-reference/`）

> 正本: [cross_reference_view.md](cross_reference_view.md)

| コンポーネント | 画面ID | props | 責務 | スコープ |
|--------------|--------|-------|------|---------|
| `CrossReferenceView` | SC-REASON-03/04/05 | `mode`, `leftRecordId`, `rightRecordId` | 照合ビュー全体。モード切替 | — |
| `RecordSelector` | — | `side: 'left' \| 'right'`, `selectedId`, `onSelect` | 対比対象選択UI | — |
| `TextCompareView` | SC-REASON-03 | `leftRecord`, `rightRecord`, `rows: CompareRow[]`, `onJudge` | テキスト対比。行ベース○/×/△判定 | MVP |
| `VisualCompareView` | SC-REASON-04 | `leftImage`, `rightImage`, `opacity`, `annotations` | ビジュアル対比。透過スライダー・丸囲み | Extended |
| `TimelineCompareView` | SC-REASON-05 | `leftTimeline`, `rightTimeline`, `connections` | タイムライン対比。時系列矢印 | Extended |
| `JudgmentIcon` | — | `status: 'match' \| 'mismatch' \| 'unknown'` | 判定アイコン（○/×/△） | — |
| `ResultCardGenerator` | — | `rows`, `onGenerate` | 全行判定完了→照合結果カード生成ボタン | — |

### 3.5 反論フェーズ（`src/renderer/components/rebuttal/`）

> 正本: [rebuttal_phase.md](rebuttal_phase.md)

| コンポーネント | 画面ID | props | 責務 |
|--------------|--------|-------|------|
| `RebuttalView` | SC-REASON-06 | — | 反論フェーズ全体コンテナ（ステートマシン）。storeから状態取得 |
| `NPCClaimPanel` | — | `claimText`, `contradictions: Contradiction[]`, `selectedIndex`, `onSelect` | NPC主張テキスト表示。矛盾箇所クリッカブル |
| `ClaimHighlight` | — | `text`, `isContradiction`, `isSelected`, `onClick` | 矛盾箇所ハイライトスパン |
| `EvidenceTray` | — | `cards: FactCardData[]`, `onDrop`, `onRemove` | 証拠カードトレイ（複合証拠モード対応） |
| `RebuttalDialogue` | — | `speaker`, `text`, `emotion` | パテ太郎の台詞・ヒントエリア |
| `SuccessAnimation` | — | `onComplete` | テキスト砕けアニメーション・温かい発光 |

### 3.6 ノベルパート（`src/renderer/components/novel/`）

> 正本: [novel_screens.md](novel_screens.md)

| コンポーネント | 画面ID | props | 責務 |
|--------------|--------|-------|------|
| `NovelOverlay` | SC-STORY-01/02 | `scene: SceneData` | ノベルシーン全体コンテナ |
| `DialogueBox` | SC-STORY-01 | `speaker`, `text`, `emotion`, `isAutoMode` | 台詞ボックス（游明朝） |
| `CharacterSprite` | — | `characterId`, `expression`, `position: 'left' \| 'center' \| 'right'`, `isEntering`, `isExiting` | キャラクター立ち絵 |
| `ChoiceOverlay` | SC-STORY-02 | `choices: Choice[]`, `onSelect`, `isSpecial` | 選択肢オーバーレイ。フェーズ2.5特殊演出対応 |
| `NovelControls` | — | `onAdvance`, `onAuto`, `onSkip`, `onBacklog`, `isAutoMode` | 操作系（テキスト送り・オート・スキップ・バックログ） |

### 3.7 調査レポート（`src/renderer/components/report/`）

> 正本: [investigation_report.md](investigation_report.md)
> スコープ: Extended

| コンポーネント | 画面ID | props | 責務 |
|--------------|--------|-------|------|
| `InvestigationReport` | SC-RESULT-01 | `evaluation: EvaluationResult` | 調査レポート全体 |
| `AxisEvaluation` | — | `axis: string`, `stars: 1\|2\|3`, `description` | 4軸評価表示（徹底度・推理力・効率性・好奇心） |
| `RankDisplay` | — | `rank: 'S'\|'A'\|'B'\|'C'`, `isHidden?` | 総合ランク表示。Sランク隠し演出 |
| `MissedCluesList` | — | `clues: MissedClue[]` | 見逃した手がかりリスト |

### 3.8 システム画面（`src/renderer/components/system/`）

| コンポーネント | 画面ID | props | 責務 |
|--------------|--------|-------|------|
| `SaveLoadModal` | SC-SAVE-01 | `mode: 'save' \| 'load'`, `slots: SaveSlotMeta[]`, `onSelect`, `onDelete`, `onClose` | セーブ/ロード画面 |
| `SettingsModal` | SC-SETTINGS-01 | `settings`, `onChange`, `onClose` | 設定画面（テキスト速度・音量等） |
| `TitleScreen` | SC-META-04 | `onNewGame`, `onContinue`, `hasSaveData` | タイトル画面 |

### 3.9 演出コンポーネント（`src/renderer/components/effects/`）

| コンポーネント | props | 責務 |
|--------------|-------|------|
| `PeekingEffects` | `phase` | 覗き込み演出の統合制御 |
| `VoiceWaveform` | `isActive` | 音声波形エフェクト（フェーズ1〜） |
| `SilhouetteOverlay` | `isActive`, `intensity` | シルエット重畳（フェーズ2〜） |
| `FingerShadow` | `isActive` | 指の影エフェクト（フェーズ2.5〜） |
| `AutonomousAnimation` | `step: 1\|2\|3`, `onComplete` | フェーズ3A自律行動3ステップ演出 |
| `OffuTransition` | `stage: 'O1'\|'O2'\|'O3'` | おっふ転換演出 |
| `ColorToneFilter` | `tone: ColorTone` | 画面全体の色調フィルタ |


## 4. props と状態の型定義方針

### 4.1 型定義ファイルの配置

```
src/common/types/
├── game.ts           # PhaseState, FactCardData, HypothesisCardData, GameState 等
├── search.ts         # SearchFormData, ResultItem, DetailRecord, SearchState 等
├── ui.ts             # PeekingEffect, ColorTone, UIState 等
├── records.ts        # BaseRecord, PatentRecord, TrademarkRecord, DesignRecord
├── ipc.ts            # IPCResult, PreloadAPI, SaveData, EpisodeData 等
└── index.ts          # 再エクスポート
```

- `src/common/types/` はメインプロセスとレンダラーの両方から参照される共有型の正本
- コンポーネントpropsの型は各コンポーネントファイル内で定義する（共有不要のため）
- ストアの状態型は `src/common/types/` に配置し、ストア実装ファイルから `import` する

### 4.2 ストアとコンポーネントの接続パターン

```typescript
// Zustand セレクタによる購読粒度制御（state_management.md §4.0 準拠）
function SearchForm() {
  // 必要な状態のみ購読（不要な再レンダリングを防止）
  const form = useSearchStore(s => s.searchForm)
  const errors = useSearchStore(s => s.validationErrors)
  const submitSearch = useSearchStore(s => s.submitSearch)

  return <SearchFormView form={form} errors={errors} onSubmit={submitSearch} />
}

// コンポーネント外からのストア更新（IPC コールバック内、state_management.md §4.0.6 準拠）
window.api.onSaveLoaded((data) => {
  useGameStore.getState().loadSave(data.game)
  useSearchStore.getState().loadSave(data.search)
})
```

### 4.3 props 設計原則

1. **Presentational / Container 分離**: ストアを直接購読する Container コンポーネントと、props のみで描画する Presentational コンポーネントを分離する。§3 の表で列挙した props は Presentational 層のもの
2. **コールバックの命名**: `on` + 動詞（`onClick`, `onSubmit`, `onDrop`, `onSelect`）
3. **children の使用**: `Modal`, `Tooltip` など汎用ラッパーは `children` を受け取る。ゲーム固有コンポーネントは明示的 props を優先
4. **フェーズ依存の振る舞い**: Container 層で `gameStore.phase` を購読し、`disabled` / `isReadOnly` / `visible` 等の props として Presentational 層に渡す。[phase_transitions.md §0.1](phase_transitions.md#01-コンポーネント状態マトリクス) のマトリクスが正本

## 5. ゲーム内テキストの取り扱い

> CLAUDE.md「コードスタイル」準拠: ゲーム内テキスト（台詞、UI文言）はハードコードせず、`src/renderer/data/` 配下のJSONから読み込む

### 5.1 テキストデータの配置

```
src/renderer/data/
├── episodes/
│   ├── episode1.json       # 第1話の台詞・選択肢・ヒントテキスト
│   ├── episode2.json
│   ├── episode3.json
│   ├── episode4.json
│   └── episode5.json
├── ui-labels.json          # UI文言（ボタンラベル・メッセージ等）
└── hints.json              # ヒントシステムのテキスト
```

### 5.2 読み込みパターン

```typescript
// エピソードデータはIPC経由でメインプロセスからロード（ipc_design.md §3 準拠）
const episodeData = await window.api.episodeLoad(episodeNumber)

// UI文言は静的 import（ビルド時バンドル）
import uiLabels from '@renderer/data/ui-labels.json'
```

### 5.3 テキスト参照の型安全性

```typescript
// エピソードスクリプトの型定義（src/common/types/game.ts）
interface DialogueLine {
  speaker: string        // glossary.md の正式キャラクター名
  text: string
  emotion?: string       // 表情タグ
}

interface Choice {
  id: string
  label: string
  isSpecial?: boolean    // フェーズ2.5特殊選択肢
}

interface SceneData {
  id: string
  lines: DialogueLine[]
  choices?: Choice[]
}
```

## 6. アセットID参照マップ

> コンポーネントが必要とするアセットの追跡表。アセット仕様の正本は [asset_list.md](../asset_list.md)。

### 6.1 コンポーネント → アセットID対応表

| コンポーネント | 使用アセットID | 備考 |
|--------------|--------------|------|
| `Header` > `Logo` | UI-16 | 九十九屋ロゴ |
| `Header` > `SystemMenu` | UI-20 | 設定/セーブ/ロード 3種 |
| `SearchForm` | UI-01 | 検索アイコン（送信ボタン） |
| `ResultList` | UI-18 | ソート切替 |
| `RecordDetail` > `TabBar` | UI-03, UI-04 | 展開/折りたたみ、タブ 4種 |
| `RecordContent` | UI-02 | ピン留め |
| `RecordCard` | UI-10 | 法域アイコン |
| `HistoryPanel` | UI-19 | 履歴アイコン |
| `InvestigationBoard` > `BoardHeader` | UI-03 | 折りたたみ |
| `InvestigationBoard` > `ToolBar` | UI-17 | 整列/自動配置 |
| `FactCard` | UI-22 | カード分類 7色アイコン |
| `ConnectionLine` | SE-20 | 音声のみ（視覚は SVG 線） |
| `HypothesisPanel` > `EliminationOverlay` | SE-06 | 音声のみ（視覚は CSS） |
| `CrossReferenceView` > `JudgmentIcon` | UI-11 | ○/×/△ 判定 |
| `RebuttalView` > `SuccessAnimation` | SE-08 | 音声のみ（視覚は CSS） |
| `NovelOverlay` > `DialogueBox` | UI-15, SE-12 | ▼ テキスト送り + 送り音 |
| `NovelOverlay` > `CharacterSprite` | CH-01, CH-02, CH-03 | キャラクター立ち絵 |
| `NovelOverlay` > `ChoiceOverlay` | SE-13 | 選択肢決定音 |
| `NovelOverlay` > `NovelControls` | SE-15 | ノベル開始音 |
| `InvestigationReport` > `AxisEvaluation` | UI-12 | ★/☆ 星アイコン |
| `InvestigationReport` > `RankDisplay` | UI-13, UI-14, SE-19 | 朱印 + 名探偵バッジ + 押下音 |
| `TitleScreen` | BG-01, UI-13, BGM-01 | タイトル背景 + 朱印 + BGM |
| `OffuTransition` | UI-21, SE-09, SE-10, SE-11 | 演出素材 + おっふ音 3段階 |
| `PeekingEffects` > `VoiceWaveform` | UI-09, SE-14 | マイクON + 検知音 |
| `ColorToneFilter` | — | CSS のみ（画像アセットなし） |
| `Toast` | UI-06, UI-07, UI-08 | 警告/成功/情報アイコン |
| `Modal` | UI-05 | 閉じるアイコン |
| `SaveLoadModal` | SE-16 | セーブ/ロード確認音 |
| `Button` / `IconButton` | SE-17 | UI 汎用操作音 |

### 6.2 背景画像の使用箇所

| 画面/フェーズ | アセットID |
|-------------|-----------|
| `TitleScreen` | BG-01 |
| 第1話ノベルパート | BG-02 |
| 第2話ノベルパート | BG-03 |
| 第3話ノベルパート | BG-04 |
| 第4話ノベルパート | BG-05 |
| 第5話ノベルパート | BG-06 |
| フェーズ3C 真エンド | BG-07 |
| フェーズ3C 偽エンド | BG-08 |

### 6.3 フォント使用マップ

| コンポーネント群 | アセットID |
|---------------|-----------|
| タイトル・見出し・`DialogueBox` | FT-01 |
| UI テキスト全般（`Button` / `TextInput` / `Select` 等） | FT-02 |
| 分類コード表示（`RecordContent`） | FT-03 |
| 欧文 UI | FT-04, FT-06 |
| 欧文見出し | FT-05 |

## 変更履歴

| 日付 | 変更内容 |
|------|---------|
| 2026-04-11 | 初版（スタブ）作成。ui_spec.md 分割に伴う新設 |
| 2026-04-12 | 全セクション記入。全画面コンポーネントツリー・共通コンポーネント・画面別コンポーネント・型定義方針・テキスト取り扱いを設計 |
| 2026-04-12 | §6 アセットID参照マップを追加（asset_list.md §2〜§7 完成に伴う追跡性確保） |
