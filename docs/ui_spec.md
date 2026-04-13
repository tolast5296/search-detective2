# UI詳細仕様書

> **ステータス: ハブ文書（§1 画面一覧 記入済み・サブ文書スタブ準備済）** — 詳細仕様は [docs/ui/](ui/) 配下のサブ文書に分割管理する。
> UI設計の基本方針は [game_design_spec.md セクション6](game_design_spec.md#6-ui設計方針) を参照。
> 関連仕様: [game_design_spec.md セクション3.1](game_design_spec.md#31-コアメカニクスj-platpat風検索)（J-PlatPat風検索）、[3.3](game_design_spec.md#33-ゲームフロー3フェーズ構成)（フェーズ構成）、[3.5](game_design_spec.md#35-インタラクティブ推理メカニクス)（推理メカニクス）

## 文書構造

ui_spec.md はUI仕様の **ハブ文書** として、画面の全体俯瞰（§1 画面一覧・遷移図）と各サブ文書への導線のみを保持する。詳細仕様は `docs/ui/` 配下のサブ文書に分割する。

### 分割方針

- **1ファイル500行を上限目安**（[CLAUDE.md「設計書サイズ管理ルール」](../CLAUDE.md) 準拠）。超えた場合は更にサブ文書を分割する。
- ハブ（ui_spec.md）には画面一覧・遷移図と免責表示のみを保持し、画面・メカニクスごとの詳細はハブに書かない。
- 各サブ文書は **1つの画面群または1つの推理メカニクス** に対応する。共通要素（コンポーネントツリー・レスポンシブ・a11y）は専用サブ文書に集約し、複数文書で重複させない。
- サブ文書から親文書への参照は `../ui_spec.md#アンカー` 形式の相対パス、サブ文書同士の参照は同じ `docs/ui/` 配下のファイル名で相対参照する。アンカーは GFM の自動生成規則を使用すること。
- サブ文書を新設・改名した場合は本表と [docs/document_map.md](document_map.md) を必ず同時更新する。

### サブ文書一覧

| サブ文書 | 担当画面ID（§1.2 全画面リスト 参照） | 内容 | 対応タスク | ステータス |
|---------|------------------------------------|------|-----------|----------|
| [ui/design_system.md](ui/design_system.md) | 全画面共通 | UI全体方針・デザインシステム（デザイントークン・共通レイアウト骨格・共通コンポーネント・状態表現・インタラクション方針・アニメーション方針・テキスト表示ルール・J-PlatPat整合規則） | 3-2 | 記入済み |
| [ui/search_screens.md](ui/search_screens.md) | SC-SEARCH-01〜06 | J-PlatPat風検索フォーム / 結果一覧 / レコード詳細（特許・商標・意匠）/ 検索履歴 | 3-3 | 記入済み |
| [ui/novel_screens.md](ui/novel_screens.md) | SC-STORY-01, SC-STORY-02 | ノベルパート本体・選択肢オーバーレイ・テキスト送り・バックログ | 3-4 | 記入済み |
| [ui/phase_transitions.md](ui/phase_transitions.md) | 全画面横断（特に SC-STORY-03） | フェーズ1〜3C 各段階のUI差分・自律行動オーバーレイ演出 | 3-5 | 記入済み |
| [ui/component_tree.md](ui/component_tree.md) | 全コンポーネント横断 | Reactコンポーネントツリー・props・状態の正本 | 3-6 | 記入済み |
| [ui/responsive_a11y.md](ui/responsive_a11y.md) | 全画面共通 | 解像度・キーボード・スクリーンリーダー・コントラスト等 | 3-7 | 記入済み |
| [ui/investigation_board.md](ui/investigation_board.md) | SC-REASON-01 | 調査ボード（事実カード・空間配置・接続線・フェーズ3A読み取り専用） | 3-8 | 記入済み |
| [ui/hypothesis_panel.md](ui/hypothesis_panel.md) | SC-REASON-02 | 仮説カード・消去法操作・ロック解放 | 3-9 | 記入済み |
| [ui/cross_reference_view.md](ui/cross_reference_view.md) | SC-REASON-03〜05 | 照合ビュー3モード（テキスト・ビジュアル・タイムライン） | 3-10 | 記入済み |
| [ui/rebuttal_phase.md](ui/rebuttal_phase.md) | SC-REASON-06 | 反論フェーズ・矛盾選択・証拠提示・ヒント連動 | 3-11 | 記入済み |
| [ui/investigation_report.md](ui/investigation_report.md) | SC-RESULT-01 | 調査レポート・4軸評価・ランク・見逃し手がかり | 3-12 | 記入済み |

> **未割当の画面:** SC-META-01〜05（タイトル・設定・エピソード選択・セーブ/ロード・事件簿）と SC-STORY-04（エンディング）には現時点でロードマップ上の対応タスクがない（Task 3-2〜3-12 のいずれにも属さない）。詳細設計が必要になった段階で `design_roadmap.md` にタスクを追加し、`ui/meta_screens.md` 等の新規サブ文書を本表に追記する。

### ステータス凡例

- **未着手** — 対応するスタブ未作成
- **スタブ** — ファイルは存在し見出し・記入ガイドのみ。本文未記入
- **記入中** — 一部記入済み
- **記入済み** — 全項目埋まり、レビュー待ち
- **確定** — レビュー完了、変更時は別途承認が必要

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
| SC-META-02 | 設定画面 | 音量・テキスト速度・ヒントモード・フォント・言語等 | メニュー/全フェーズ | `SettingsPanel`, `HintModeSelector` | [セクション3.5.7](game_design_spec.md#357-ヒント段階システムgraduated-hint-system-mvp-相棒モード固定--extended-3モード選択) |
| SC-META-03 | エピソード選択画面 | 解放済みエピソードのリストと進捗表示、事件簿への導線 | メニュー | `EpisodeSelect` | [セクション4.4](game_design_spec.md#44-エピソード構成案) |
| SC-META-04 | セーブ/ロード画面 | セーブスロット一覧、メタデータ（話数・フェーズ・日時） | メニュー/全フェーズ | `SaveLoadScreen`, `SaveSlotCard` | CLAUDE.md「ゲーム状態管理」 |
| SC-META-05 | 事件簿 | 発見済みサブストーリー（SS-01〜04）・暗の誘導（D-01〜05）のタイムライン表示、未発見は「???」 | メニュー | `CaseArchive` | [セクション3.5.6](game_design_spec.md#356-自由捜査--サブストーリー発見free-investigation-extended) |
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
| SC-REASON-01 | 調査ボード | 画面右30〜40%の常設ワークスペース。事実カードの空間配置と接続線で推理マップを構築 | 全フェーズ常設（3Aで読み取り専用） | `InvestigationBoard`, `FactCard`, `ConnectionLine` | [セクション3.5.1](game_design_spec.md#351-調査ボードinvestigation-board-mvp) |
| SC-REASON-02 | 仮説パネル | 画面下部に水平表示される仮説カード群と消去法UI | クライマックス前後 | `HypothesisPanel`, `HypothesisCard`, `EliminationStack` | [セクション3.5.2](game_design_spec.md#352-仮説カード--消去法パネルhypothesis-elimination-panel-mvp) |
| SC-REASON-03 | 照合ビュー（テキスト対比） | 左右分割でクレーム要件・指定商品・名義等をフィールド対比、○/×/△判定 | 第1〜3話、第5話の該当場面 | `CrossReferenceView`, `TextCompareTable` | [セクション3.5.3](game_design_spec.md#353-照合ビュー--対比テーブルcross-reference-view-mvp-テキスト対比--extended-ビジュアルタイムライン対比) |
| SC-REASON-04 | 照合ビュー（ビジュアル対比） | 画像を左右に並べ、透過スライダー・丸囲みツールで類似点指摘 | 第4話 | `CrossReferenceView`, `ImageCompare`, `AnnotationTool` | [セクション3.5.3](game_design_spec.md#353-照合ビュー--対比テーブルcross-reference-view-mvp-テキスト対比--extended-ビジュアルタイムライン対比) |
| SC-REASON-05 | 照合ビュー（タイムライン対比） | 日付を時系列に並べ、矢印で因果関係を描画 | 第1話、第3話 | `CrossReferenceView`, `TimelineCompare` | [セクション3.5.3](game_design_spec.md#353-照合ビュー--対比テーブルcross-reference-view-mvp-テキスト対比--extended-ビジュアルタイムライン対比) |
| SC-REASON-06 | 反論フェーズ | NPC の主張表示、矛盾箇所のハイライト選択、調査ボードから証拠を提示（証拠セットトレイ対応） | 各話クライマックス | `RebuttalView`, `EvidenceSetTray`, `ClaimHighlight` | [セクション3.5.4](game_design_spec.md#354-反論フェーズ--証拠突きつけ-mvp) |
| SC-RESULT-01 | 調査レポート | 4軸評価（徹底度・推理力・効率性・好奇心）、総合ランク、見逃した手がかりリスト | エピソード終了時 | `InvestigationReport`, `RankBadge`, `MissedCluesList` | [セクション3.5.5](game_design_spec.md#355-探偵評価--調査レポートinvestigation-report-extended) |

> **注:** 「関連コンポーネント」列は命名の暫定案であり、[ui/component_tree.md](ui/component_tree.md) で正式に確定する。

### 1.3 全体画面遷移図

ゲーム開始からエンディングまでの主動線。詳細な分岐・UI変化は [ui/phase_transitions.md](ui/phase_transitions.md) で扱う。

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
- フェーズ3A ではプレイヤー操作が無効化され、SC-STORY-03 オーバーレイの下で FORM → RESULTS → DETAIL → BOARD が自動進行する（詳細は [ui/phase_transitions.md](ui/phase_transitions.md) §4）。
- フェーズ2.5 では NOVEL に SC-STORY-02 選択肢オーバーレイが重畳される。

### 1.5 サブ文書への索引

各画面IDの詳細仕様の所在は冒頭「文書構造 → サブ文書一覧」表を参照。共通要素は以下の通り：

- **UI全体方針・デザインシステム**（全画面共通）→ [ui/design_system.md](ui/design_system.md)
- 推理メカニクス（SC-REASON-XX, SC-RESULT-01）の詳細 → [ui/investigation_board.md](ui/investigation_board.md) ほか各メカニクス文書
- 検索画面群（SC-SEARCH-XX）の詳細 → [ui/search_screens.md](ui/search_screens.md)
- ノベル・選択肢（SC-STORY-01, 02）の詳細 → [ui/novel_screens.md](ui/novel_screens.md)
- フェーズごとのUI差分 → [ui/phase_transitions.md](ui/phase_transitions.md)
- コンポーネント実装方針 → [ui/component_tree.md](ui/component_tree.md)
- レスポンシブ・a11y → [ui/responsive_a11y.md](ui/responsive_a11y.md)

## 2. 免責表示

「本作は特許庁および独立行政法人工業所有権情報・研修館（INPIT）とは一切関係のないフィクションです」

## 変更履歴

| 日付 | 変更内容 |
|------|---------|
| 2026-04-11 | §1 画面一覧を記入（画面ID命名規則・全画面リスト・全体画面遷移図・エピソード内画面遷移図・§2以降との対応）。Task 3-1（[design_roadmap.md](design_roadmap.md#フェーズ-3-ui仕様書)）の成果物。 |
| 2026-04-11 | ハブ文書化リファクタ。§2〜§6 旧テンプレートを削除し、`docs/ui/` 配下に10サブ文書スタブ（search_screens / novel_screens / phase_transitions / component_tree / responsive_a11y / investigation_board / hypothesis_panel / cross_reference_view / rebuttal_phase / investigation_report）を新設。「文書構造」セクションを追加し、500行ルール・サブ文書一覧・未割当画面の注記を明文化。§1.5 を「サブ文書への索引」に改題。免責表示を §2 に繰り上げ。 |
| 2026-04-11 | Task 3-3 成果物として [ui/search_screens.md](ui/search_screens.md) が初版記入完了したことに伴い、サブ文書一覧のステータスを「スタブ」→「記入中」に更新 |
| 2026-04-11 | フェーズ 3 ロードマップ改定に伴い、サブ文書一覧表の先頭に `ui/design_system.md`（Task 3-2 UI全体方針・デザインシステム）行を追加し、既存10サブ文書の対応タスク番号を 3-2〜3-11 → 3-3〜3-12 に繰り下げ。§1.5 サブ文書索引にも `design_system.md` を追記。未割当画面の注記内のタスク範囲表記も更新。 |
| 2026-04-12 | サブ文書一覧ステータス更新: `design_system.md` スタブ→記入済み（前回更新漏れの修正）、`search_screens.md` 記入中→記入済み（Task 3-3 全セクション記入完了確認） |
| 2026-04-12 | Task 3-8 成果物として [ui/investigation_board.md](ui/investigation_board.md) が初版記入完了。サブ文書一覧のステータスを「スタブ」→「記入済み」に更新 |
| 2026-04-12 | 文書管理評価v2（document_management_evaluation_v2.md）指摘に基づき、サブ文書一覧のステータスを一括更新: novel_screens / component_tree / responsive_a11y / hypothesis_panel / cross_reference_view / rebuttal_phase / investigation_report の7ファイルを「スタブ」→「記入済み」に修正。全11サブ文書が「記入済み」ステータスに統一 |
