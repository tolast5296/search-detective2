# UI詳細仕様書

> **ステータス: §1 記入済み（§2 以降テンプレート）** — §1 画面一覧・遷移図が確定。§2〜§6 は Task 3-2 以降で記入する（タスク番号は [design_roadmap.md](design_roadmap.md#phase-3-ui仕様書) 参照）。
> UI設計の基本方針は [game_design_spec.md セクション6](game_design_spec.md#6-ui設計方針) を参照。
> 関連仕様: [game_design_spec.md セクション3.1](game_design_spec.md#31-コアメカニクスj-platpat風検索)（J-PlatPat風検索）、[3.3](game_design_spec.md#33-ゲームフロー3フェーズ構成)（フェーズ構成）、[3.5](game_design_spec.md#35-インタラクティブ推理メカニクス)（推理メカニクス）

## 1. 画面一覧

### 1.1 画面ID命名規則

`SC-<カテゴリ>-<連番>` 形式。カテゴリは以下の5種類：

| 接頭辞 | カテゴリ | 説明 |
|--------|---------|------|
| `SC-META-` | メタ画面 | タイトル・設定・セーブ/ロード・事件簿等、ゲーム進行に属さないシステム画面 |
| `SC-STORY-` | ノベル/演出画面 | ノベルパート本体、選択肢、フェーズ演出、エンディング |
| `SC-SEARCH-` | 検索画面 | J-PlatPat風検索フォーム・結果一覧・レコード詳細・履歴 |
| `SC-REASON-` | 推理メカニクス画面 | 調査ボード・仮説パネル・照合ビュー・反論フェーズ（[セクション3.5](game_design_spec.md#35-インタラクティブ推理メカニクス)） |
| `SC-RESULT-` | 評価/結果画面 | 調査レポート |

### 1.2 全画面リスト

| 画面ID | 画面名 | 概要 | 主な利用フェーズ | 関連コンポーネント（暫定） | 根拠 |
|--------|--------|------|------------------|----------------------------|------|
| SC-META-01 | タイトル画面 | ゲーム起動直後のトップ。「はじめから / つづきから / 事件簿 / 設定 / 終了」メニュー | メニュー | `TitleScreen` | 標準構成 |
| SC-META-02 | 設定画面 | 音量・テキスト速度・ヒントモード・フォント・言語等 | メニュー/全フェーズ | `SettingsPanel`, `HintModeSelector` | [セクション3.5.7](game_design_spec.md#357-ヒント段階システムgraduated-hint-system) |
| SC-META-03 | エピソード選択画面 | 解放済みエピソードのリストと進捗表示、事件簿への導線 | メニュー | `EpisodeSelect` | [セクション4.4](game_design_spec.md#44-エピソード構成案) |
| SC-META-04 | セーブ/ロード画面 | セーブスロット一覧、メタデータ（話数・フェーズ・日時） | メニュー/全フェーズ | `SaveLoadScreen`, `SaveSlotCard` | CLAUDE.md「ゲーム状態管理」 |
| SC-META-05 | 事件簿 | 発見済みサブストーリー（SS-01〜04）・暗の誘導（D-01〜05）のタイムライン表示、未発見は「???」 | メニュー | `CaseArchive` | [セクション3.5.6](game_design_spec.md#356-自由捜査--サブストーリー発見free-investigation) |
| SC-STORY-01 | ノベルパート画面 | 依頼人との会話・キャラ立ち絵・テキスト送り・バックログ・スキップ | フェーズ1, 2, 3B, 3C | `NovelView`, `DialogueBox`, `CharacterPortrait`, `Backlog` | episodes/episode1-5.md |
| SC-STORY-02 | 選択肢オーバーレイ | ノベル内の分岐選択肢UI（通常の選択肢・フェーズ2.5 の着替え選択） | 分岐時 / フェーズ2.5 | `ChoiceOverlay` | [セクション3.3](game_design_spec.md#33-ゲームフロー3フェーズ構成) フェーズ2.5 |
| SC-STORY-03 | フェーズ3A 自律行動オーバーレイ | 依頼テキスト・ナビゲーション消去、検索画面のみ、パテ太郎の自律クリック演出（3ステップ）| フェーズ3A | `AutopilotOverlay`, `AutoClickIndicator` | [セクション3.3](game_design_spec.md#33-ゲームフロー3フェーズ構成) フェーズ3A, [セクション6.2](game_design_spec.md#62-フェーズ3のui演出) |
| SC-STORY-04 | エンディング画面 | 真エンド/偽エンドの結末演出とスタッフロール | フェーズ3C / 偽エンド | `EndingView`, `StaffRoll` | [セクション3.3](game_design_spec.md#33-ゲームフロー3フェーズ構成) フェーズ3C |
| SC-SEARCH-01 | 検索フォーム | 出願人 / キーワード / 分類コード / 日付範囲 / 状態のフィールド指定型フォーム | フェーズ1, 2, 3A（自動操作）, 3B | `SearchForm`, `FieldInput`, `DateRangePicker` | [セクション3.2](game_design_spec.md#32-検索フィールド構成) |
| SC-SEARCH-02 | 検索結果一覧 | ヒットレコードのサマリ行（表示ID・種別・タイトル・出願人・状態）、クリックで詳細展開 | フェーズ1, 2, 3A, 3B | `SearchResults`, `ResultRow` | [セクション3.1](game_design_spec.md#31-コアメカニクスj-platpat風検索), [ui-jpplatpat.md](../.claude/skills/ui-jpplatpat.md) |
| SC-SEARCH-03 | レコード詳細（特許/実用新案） | 書誌事項 / 特許請求の範囲 / 明細書 / 経過情報 のタブ構成 | 第2・3話中心、全話 | `RecordDetail`, `PatentTabs` | [search_database_spec.md](search_database_spec.md), records/ep2-3_records.md |
| SC-SEARCH-04 | レコード詳細（商標） | 書誌事項 / 指定商品・区分（ニース分類）/ 経過情報 のタブ構成 | 第1話中心、全話 | `RecordDetail`, `TrademarkTabs` | records/ep1_records.md |
| SC-SEARCH-05 | レコード詳細（意匠） | 書誌事項 / 意匠画像 / 意匠分類 / 経過情報 のタブ構成 | 第4話中心、全話 | `RecordDetail`, `DesignTabs`, `DesignImageViewer` | records/ep4_records.md |
| SC-SEARCH-06 | 検索履歴パネル | 過去の検索式をリスト表示し、再実行・編集可能 | フェーズ1, 2, 3B | `SearchHistory` | [ui-jpplatpat.md](../.claude/skills/ui-jpplatpat.md) |
| SC-REASON-01 | 調査ボード | 画面右30〜40%の常設ワークスペース。事実カードの空間配置と接続線で推理マップを構築 | 全フェーズ常設（3Aで読み取り専用） | `InvestigationBoard`, `FactCard`, `ConnectionLine` | [セクション3.5.1](game_design_spec.md#351-調査ボードinvestigation-board) |
| SC-REASON-02 | 仮説パネル | 画面下部に水平表示される仮説カード群と消去法UI | クライマックス前後 | `HypothesisPanel`, `HypothesisCard`, `EliminationStack` | [セクション3.5.2](game_design_spec.md#352-仮説カード--消去法パネルhypothesis-elimination-panel) |
| SC-REASON-03 | 照合ビュー（テキスト対比） | 左右分割でクレーム要件・指定商品・名義等をフィールド対比、○/×/△判定 | 第1〜3話、第5話の該当場面 | `CrossReferenceView`, `TextCompareTable` | [セクション3.5.3](game_design_spec.md#353-照合ビュー--対比テーブルcross-reference-view) |
| SC-REASON-04 | 照合ビュー（ビジュアル対比） | 画像を左右に並べ、透過スライダー・丸囲みツールで類似点指摘 | 第4話 | `CrossReferenceView`, `ImageCompare`, `AnnotationTool` | [セクション3.5.3](game_design_spec.md#353-照合ビュー--対比テーブルcross-reference-view) |
| SC-REASON-05 | 照合ビュー（タイムライン対比） | 日付を時系列に並べ、矢印で因果関係を描画 | 第1話、第3話 | `CrossReferenceView`, `TimelineCompare` | [セクション3.5.3](game_design_spec.md#353-照合ビュー--対比テーブルcross-reference-view) |
| SC-REASON-06 | 反論フェーズ | NPC の主張表示、矛盾箇所のハイライト選択、調査ボードから証拠を提示（証拠セットトレイ対応） | 各話クライマックス | `RebuttalView`, `EvidenceSetTray`, `ClaimHighlight` | [セクション3.5.4](game_design_spec.md#354-反論フェーズ--証拠突きつけrebuttal-phase) |
| SC-RESULT-01 | 調査レポート | 4軸評価（徹底度・推理力・効率性・好奇心）、総合ランク、見逃した手がかりリスト | エピソード終了時 | `InvestigationReport`, `RankBadge`, `MissedCluesList` | [セクション3.5.5](game_design_spec.md#355-探偵評価--調査レポートinvestigation-report) |

> **注:** 「関連コンポーネント」列は命名の暫定案であり、§5 コンポーネント設計で正式に確定する。

### 1.3 全体画面遷移図

ゲーム開始からエンディングまでの主動線。詳細な分岐・UI変化は §4 フェーズ別UI変化で扱う。

```mermaid
flowchart TD
    TITLE[SC-META-01 タイトル画面]
    SAVE[SC-META-04 セーブ/ロード]
    SETT[SC-META-02 設定]
    ARCH[SC-META-05 事件簿]
    EPSEL[SC-META-03 エピソード選択]

    TITLE --> EPSEL
    TITLE --> SAVE
    TITLE --> SETT
    TITLE --> ARCH

    EPSEL --> EP_PLAY

    subgraph EP_PLAY["エピソード進行"]
        direction TB
        P1[フェーズ1: 指示型検索<br/>ノベル ⇄ 検索 ⇄ 推理]
        P2[フェーズ2: 気づき<br/>ノイズ混入エスカレート]
        P25{フェーズ2.5<br/>SC-STORY-02<br/>着替える?}
        P3A[フェーズ3A: 自律行動<br/>SC-STORY-03]
        P3B[フェーズ3B: 最終検索<br/>プレイヤーに操作権復帰]
        P3C[フェーズ3C: おっふ→エンド]

        P1 --> P2 --> P25
        P25 -->|着替える| BADEND[SC-STORY-04<br/>偽エンド]
        P25 -->|着替えない| P3A --> P3B --> P3C
    end

    P3C --> REPORT[SC-RESULT-01 調査レポート]
    REPORT --> EPSEL
    BADEND --> TITLE
```

**注記:**
- フェーズ1・2・3B は第1〜4話および第5話前半の通常プレイ。フェーズ2.5・3A・3C は第5話のみに存在する（`docs/game_design_spec.md` セクション3.3）。
- 第1〜4話は「フェーズ1相当」のみで完結し、話末に SC-RESULT-01 を経てエピソード選択に戻る。
- SC-META-02・04 は全フェーズから一時的に呼び出し可能（モーダル）。

### 1.4 エピソード内の画面遷移（フェーズ1 標準）

ノベルパートと検索・推理メカニクスの相互遷移。各エピソードの手がかり発見〜反論〜レポートまで共通の動線。

```mermaid
flowchart LR
    NOVEL[SC-STORY-01<br/>ノベル]
    FORM[SC-SEARCH-01<br/>検索フォーム]
    RESULTS[SC-SEARCH-02<br/>検索結果一覧]
    DETAIL[SC-SEARCH-03/04/05<br/>レコード詳細]
    HIST[SC-SEARCH-06<br/>検索履歴]
    BOARD[SC-REASON-01<br/>調査ボード<br/>常設]
    HYPO[SC-REASON-02<br/>仮説パネル]
    XREF[SC-REASON-03/04/05<br/>照合ビュー]
    REBUT[SC-REASON-06<br/>反論フェーズ]
    REPORT[SC-RESULT-01<br/>調査レポート]

    NOVEL <-->|依頼受諾/報告| FORM
    FORM --> RESULTS
    FORM <--> HIST
    RESULTS -->|行クリック| DETAIL
    DETAIL -->|📌ピン留め| BOARD
    BOARD -->|事実カード供給| HYPO
    BOARD -->|2レコード選択| XREF
    XREF -->|照合結果カード| BOARD
    HYPO -->|残存仮説確定| REBUT
    BOARD -->|証拠提示| REBUT
    REBUT -->|成功| NOVEL
    NOVEL -->|エピソード終了| REPORT
```

**注記:**
- SC-REASON-01 調査ボードは画面右に常設されるため、厳密には「遷移先」ではなく「常駐パネル」。上図では情報供給の関係を示すためノードとして描いている。
- 検索→詳細→ピン留めのループはエピソード中何度も繰り返される。
- フェーズ3A ではプレイヤー操作が無効化され、SC-STORY-03 オーバーレイの下で FORM → RESULTS → DETAIL → BOARD が自動進行する（詳細は §4.4）。
- フェーズ2.5 では NOVEL に SC-STORY-02 選択肢オーバーレイが重畳される。

### 1.5 §2 以降との対応

| ui_spec.md セクション | 対象画面ID | 対応タスク |
|----------------------|-----------|---------------|
| §2 J-PlatPat風検索画面 | SC-SEARCH-01〜06 | 3-2 |
| §3 ノベルパート画面 | SC-STORY-01, SC-STORY-02 | 3-3 |
| §4 フェーズ別UI変化 | 全画面のフェーズ別差分、特に SC-STORY-03 | 3-4 |
| §5 コンポーネント設計 | 全コンポーネントのツリー・props | 3-5 |
| §6 レスポンシブ・a11y | 全画面共通 | 3-6 |
| §7 調査ボードUI | SC-REASON-01 | 3-7 |
| §8 仮説パネルUI | SC-REASON-02 | 3-8 |
| §9 照合ビューUI | SC-REASON-03〜05 | 3-9 |
| §10 反論フェーズUI | SC-REASON-06 | 3-10 |
| §11 調査レポートUI | SC-RESULT-01 | 3-11 |

## 2. J-PlatPat風検索画面

<!--
記入ガイド:
- J-PlatPat風検索画面の全体レイアウト（ワイヤーフレーム）
- サブセクション2.1〜2.4に各コンポーネントの詳細を記入
- 参照: game_design_spec.md セクション3.1（J-PlatPat風検索）、セクション6（UI方針）
- ゲーム内テキストはsrc/renderer/data/配下のJSONから読み込む（CLAUDE.md参照）
-->

### 2.1 検索フォーム

### 2.2 検索結果一覧

### 2.3 レコード詳細表示

### 2.4 タブ構成（書誌事項・クレーム・明細書・経過情報）

## 3. ノベルパート画面

<!--
記入ガイド:
- テキスト表示エリア、キャラクター立ち絵表示、選択肢UIのレイアウト
- テキスト送り・バックログ・スキップ等の操作仕様
- 参照: asset_list.md セクション1（キャラクター画像）— 表示する画像アセット
-->

## 4. フェーズ別UI変化

<!--
記入ガイド:
- 各フェーズ（4.1〜4.6）で変化するUI要素を記載
- 検索フォームの活性/非活性、表示されるボタン、ナビゲーション制御等
- 参照: game_design_spec.md セクション3.3（フェーズ構成）
-->

### 4.1 フェーズ1（指示型検索）

### 4.2 フェーズ2（自由検索）

### 4.3 フェーズ2.5（正体発覚・選択）

### 4.4 フェーズ3A（自律行動）

### 4.5 フェーズ3B（最終検索）

### 4.6 フェーズ3C（エンディング）

## 5. コンポーネント設計

<!--
記入ガイド:
- 主要Reactコンポーネントのツリー構造を記載
- 各コンポーネントの責務、props、状態を定義
- 関数コンポーネント + hooksで設計（CLAUDE.md「コードスタイル」参照）
- パスエイリアス（@renderer/等）を使用（CLAUDE.md参照）
-->

## 6. レスポンシブ・アクセシビリティ

## 7. 免責表示

「本作は特許庁および独立行政法人工業所有権情報・研修館（INPIT）とは一切関係のないフィクションです」

## 変更履歴

| 日付 | 変更内容 |
|------|---------|
| 2026-04-11 | §1 画面一覧を記入（画面ID命名規則・全画面リスト・全体画面遷移図・エピソード内画面遷移図・§2以降との対応）。Task 3-1（[design_roadmap.md](design_roadmap.md#phase-3-ui仕様書)）の成果物。 |
