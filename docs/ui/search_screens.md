# 検索画面（J-PlatPat風）

> [ui_spec.md](../ui_spec.md) のサブ文書。
> 担当範囲: SC-SEARCH-01〜06（[親文書 §1.2 全画面リスト](../ui_spec.md#12-全画面リスト) 参照）
> 対応タスク: 3-3（[design_roadmap.md](../design_roadmap.md#フェーズ-3-ui仕様書)）
> ステータス: 記入済み（2026-04-12 全セクション記入完了確認）

## 関連仕様

- [ui/design_system.md](design_system.md) — 全画面共通のデザイントークン・共通コンポーネント・状態表現・解像度対応（本書の直接の上流正本）
- [brand_concept.md §3.10 インゲーム・フレーム構図](../brand_concept.md#310-インゲームフレーム構図スマートフォン枠のメタフレーム) — メタフレーム・視点ルール
- [brand_concept.md §5 J-PlatPat との関係](../brand_concept.md#5-j-platpat-との関係類似度方針) — 類似度方針の正本
- [game_design_spec.md §3.1](../game_design_spec.md#31-コアメカニクスj-platpat風検索) — J-PlatPat風検索の方針
- [game_design_spec.md §3.2](../game_design_spec.md#32-検索フィールド構成) — 検索フィールド構成
- [game_design_spec.md §3.3](../game_design_spec.md#33-ゲームフロー3フェーズ構成) — フェーズ別挙動の根拠
- [game_design_spec.md §6.1](../game_design_spec.md#61-j-platpat風ui) — UI設計方針
- [game_design_spec.md §6.2](../game_design_spec.md#62-フェーズ3のui演出) — フェーズ3A/3B のUI演出
- [game_design_spec.md §6.3](../game_design_spec.md#63-免責表示) — 免責表示
- [search_database_spec.md §1 データモデル](../search_database_spec.md#1-データモデル) — レコード型定義（BaseRecord / PatentRecord / TrademarkRecord / DesignRecord）
- [search_database_spec.md §3 検索ロジック](../search_database_spec.md#3-検索ロジック) — マッチング方式・ソート順・ノイズ混入
- [ui/investigation_board.md](investigation_board.md) — ピン留め送信先。本書 §4 の送信後フィードバックは本ファイルで詳細化
- [ui/phase_transitions.md](phase_transitions.md) — フェーズ別レイアウト変化の全パターン正本（本書 §1.4 は検索画面側の差分のみ）
- [.claude/skills/ui-jpplatpat.md](../../.claude/skills/ui-jpplatpat.md) — J-PlatPat風UI実装ガイド
- `docs/records/ep1-5_records.md` — 法域別レコードの実フィールド値（§4.1〜§4.3 の表示項目の根拠）

## 本書のスコープ

本書は「検索パート」のメインビューポート（[design_system.md §2.2 画面占有比率（検索パート）](design_system.md#22-画面占有比率検索パート) の 60〜70% 部分）に描画される全画面を担当する。右側 30〜40% の調査ボードは [ui/investigation_board.md](investigation_board.md)（Task 3-8）、ノベルパートは [ui/novel_screens.md](novel_screens.md)（Task 3-4）、フェーズ別変化は [ui/phase_transitions.md](phase_transitions.md)（Task 3-5）を参照する。

本書内の配色・フォント・余白は [design_system.md §1 デザイントークン](design_system.md#1-デザイントークン) の CSS 変数名で参照し、独自の HEX 値・px 値は定義しない（§10 解像度対応・単位系ルールに従い、整数 px と既存トークンのみ使用）。

## 1. 画面全体レイアウト

### 1.1 論理基準と外枠

- 論理基準: 1920×1080（[design_system.md §10.1](design_system.md#101-論理基準と対応解像度)）
- 画面外縁: `--radius-screen`（8px）の微曲線 + `--shadow-screen-edge` のインセットシャドウ（メタフレーム、[design_system.md §2.1](design_system.md#21-メタフレーム原則)）
- 検索パートは [design_system.md §2.2](design_system.md#22-画面占有比率検索パート) の 2 カラム構造に収まる。本書は左側「メインビューポート」の内部構造を定義する

### 1.2 メインビューポート内部構造

メインビューポート（幅 1152〜1344px / 全幅の 60〜70%、高さ 1080px からヘッダー 64px とフッター 40px を引いた 976px）は 3 領域に縦分割する。

```
┌─ メインビューポート（論理幅 1280px を基準に記述）────────────┐
│ 検索フォーム領域（SC-SEARCH-01）   高さ 240px                │
│ ┌────────────────────────────────────────────────────────┐ │
│ │ [出願人] [キーワード] [分類コード] [日付範囲] [状態]      │ │
│ │ [クリア]                            [検索 🔍]             │ │
│ └────────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────────┤
│ 結果＋詳細領域                     高さ 736px                │
│ ┌─ 結果一覧（SC-SEARCH-02）───┐ ┌─ レコード詳細 ─────────┐ │
│ │ 幅 480px                     │ │ 幅 800px                │ │
│ │ ▸ ResultRow × N              │ │ 選択中のレコードの      │ │
│ │                              │ │ RecordDetail            │ │
│ │                              │ │ （§4）                  │ │
│ │                              │ │                         │ │
│ └──────────────────────────────┘ └─────────────────────────┘ │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

- 検索フォーム領域と結果＋詳細領域は `--border-subtle` で区切る
- 結果一覧 ↔ レコード詳細の区切りも `--border-subtle`
- **検索履歴パネル（SC-SEARCH-06）** は結果＋詳細領域の上にスライドして重なるドロワー形式とする（§5 で詳述）。常設ではなく、ヘッダーの履歴アイコンまたは `Alt+H` で開閉
- 結果一覧の最小幅は 480px、レコード詳細の最小幅は 720px。論理基準 1280px ではそれぞれ 480px / 800px 固定

### 1.3 ヘッダー・フッターとの関係

[design_system.md §2.2](design_system.md#22-画面占有比率検索パート) のグローバルヘッダー（高さ 64px）・フッター装丁帯（高さ 40px）は検索画面でも同一。本書では検索画面に固有のヘッダー要素のみを記載する。

- ヘッダー左: ロゴ「検索探偵パテ太郎」（游明朝 Demibold、`--font-size-lg`、`--color-ink-primary`）
- ヘッダー中央: 現在のエピソード番号・話タイトル（`--font-size-sm`、`--color-ink-secondary`）
- ヘッダー右: 履歴アイコン（`IconButton`、`Alt+H`）／設定アイコン（`IconButton`、`F10`）／調査ボード開閉トグル（`IconButton`、`Ctrl+D`）
- フッターの装丁帯は検索画面で装飾のみ。クリック操作要素は置かない

### 1.4 フェーズ別レイアウト変化（検索画面側の差分）

[ui/phase_transitions.md](phase_transitions.md) の正本サマリーに対し、検索画面固有の差分のみを記述する。

| フェーズ | 検索フォーム | 結果一覧 | レコード詳細 | 履歴パネル | 備考 |
|---------|-------------|---------|------------|----------|------|
| フェーズ1-2 | 全フィールド活性 | 通常 | 通常 | 手動開閉 | 通常状態 |
| フェーズ2.5 | 通常 | 通常（B-04 が選択肢として強調） | 通常 | 手動開閉 | 着替え選択の対象が R-DSX-01（B-04）として結果末尾にハイライト。詳細は [ui/phase_transitions.md](phase_transitions.md) |
| フェーズ3A | **非活性**（入力は受け付けるが送信不可。自律行動のみ有効） | 自律ハイライト | 自律展開 | 開閉不可 | ヘッダー右の履歴・設定・調査ボードトグルも非活性。キーボードショートカットも全て無効化。詳細は [ui/phase_transitions.md](phase_transitions.md) |
| フェーズ3B | 全フィールド活性 | 通常 | 通常 | 手動開閉 | 操作権復帰。ヒントで推奨キーワードがハイライト |
| フェーズ3C | エンディング遷移後は非表示 | — | — | — | エンディング演出は [ui/novel_screens.md](novel_screens.md)（Task 3-4）で扱う |

**重要**: 本書は論理的に「何を表示するか」だけを定義する。動的遷移・演出タイミングは [ui/phase_transitions.md](phase_transitions.md) が正本。

## 2. 検索フォーム（SC-SEARCH-01）

### 2.1 配置

メインビューポート最上段の帯状領域（高さ 240px）。[design_system.md §3.2 入力コンポーネント](design_system.md#32-入力コンポーネント) の `TextInput` / `DateInput` / `Select` を使用する。全フィールドは「検索窓UI内部」に分類され、`:focus-visible` のアウトラインに `--color-cool-cyan` を使用できる（[design_system.md §1.1](design_system.md#11-カラートークン) 寒色使用ルール）。

### 2.2 フィールド構成

[game_design_spec.md §3.2](../game_design_spec.md#32-検索フィールド構成) の 5 フィールド ＋ 種別切替を実装する。フィールドは 2 行 × 5 列のグリッドに配置する。

```
┌─ 種別切替 ──────────────────────────────────────────────┐
│ ( ) 全種別   (●) 特許・実用新案   ( ) 商標   ( ) 意匠  │
├─────────────────────────────────────────────────────────┤
│ 出願人／権利者     │ キーワード                          │
│ [____________]     │ [_______________________________]   │
│                    │                                     │
│ 分類コード         │ 日付範囲            │ 状態          │
│ [_________]        │ [____] 〜 [____]   │ [▼ 全て]     │
├─────────────────────────────────────────────────────────┤
│ [クリア]                              [検索 🔍]          │
└─────────────────────────────────────────────────────────┘
```

| フィールド名 | コンポーネント | プレースホルダ | 補足 |
|------------|-------------|--------------|------|
| 種別切替 | `Radio` グループ | — | 全種別 / 特許・実用新案 / 商標 / 意匠 の4択。デフォルトは「全種別」。種別により分類コードのラベル（IPC / ニース分類 / 意匠分類）が切り替わる |
| 出願人／権利者 | `TextInput` | 例: 山瀬 彩 | 部分一致（[search_database_spec.md §3.1](../search_database_spec.md#31-検索フィールドとマッチング方式)）。`inventor` / `creator` もこのフィールドで横断検索する |
| キーワード | `TextInput` | 例: 対話型 エージェント | 複数語はスペース区切りで AND 結合。`title` / `specification` / `designatedGoods` / `searchableKeywords` を対象 |
| 分類コード | `TextInput`（モノスペース） | 例: G06Q（特許）／30（商標）／07-06（意匠） | 前方一致。フォントは `--font-mono` |
| 日付範囲 | `DateInput` × 2 | 開始〜終了 | YYYY-MM-DD 形式。`filingDate` を基準とする。片方省略可 |
| 状態 | `Select` | 全て | 選択肢: 全て／審査中／登録／拒絶／消滅／取り下げ／更新なし（[search_database_spec.md §1.1](../search_database_spec.md#11-共通ベースbaserecord) の `status` 値）|

**フィールド寸法**:
- ラベル: `--font-gothic` `--font-size-sm` `--font-weight-medium` `--color-ink-primary`
- 入力高さ: 40px（`TextInput` / `DateInput` / `Select` 共通）
- フィールド間マージン: 縦 `--space-4`、横 `--space-4`
- 左右パディング: `--space-5`

### 2.3 入力バリデーション

| 場面 | 表現 |
|------|------|
| 日付範囲で開始 > 終了 | フィールド下に赤文字（[design_system.md §4.2 エラー](design_system.md#42-エラー) の「回復可能」）。検索ボタンは非活性 |
| 分類コード形式不正 | 種別ごとの期待形式を Tooltip で案内（特許: アルファベット + 数字、意匠: `N-NN` 2階層、商標: 1〜45 の整数）。エラー表示はしない（部分一致のため） |
| 全フィールド空欄での検索実行 | 検索ボタン非活性＋「少なくとも 1 フィールドを入力してください」の Tooltip |

### 2.4 操作

| 要素 | 配置 | 動作 |
|------|-----|------|
| 検索ボタン | フォーム右下 | `Button primary`。アイコン「ルーペ」＋テキスト「検索」。Enter キーでも実行 |
| クリアボタン | フォーム左下 | `Button secondary`。全フィールドを初期状態に戻す。履歴は保持 |
| 各フィールドの × アイコン | 入力値が入っている場合のみ表示 | 該当フィールドのみクリア |

### 2.5 キーボードショートカット（検索画面固有）

[design_system.md §5.5](design_system.md#55-ショートカット全画面共通) の全画面共通ショートカットに加えて、検索画面では以下を追加する。

| ショートカット | 動作 |
|---------------|------|
| `Ctrl+F` / `Cmd+F` | 検索フォーム「キーワード」欄にフォーカス（[design_system.md §5.1](design_system.md#51-キーボードナビゲーション) の既定を踏襲） |
| `Enter`（検索フォーム内）| 検索実行 |
| `Esc`（検索フォーム内）| 現在フォーカスのフィールドをクリア |
| `Alt+H` | 検索履歴パネル開閉（§5） |
| `Tab` | フィールド間移動（種別切替 → 出願人 → キーワード → 分類 → 日付開始 → 日付終了 → 状態 → クリア → 検索） |

### 2.6 フェーズ別の挙動

| フェーズ | フォームの状態 |
|---------|--------------|
| フェーズ1-2 / 3B | 通常（全フィールド活性） |
| フェーズ2.5 | 通常。ただし結果一覧で B-04 が強調される（§3.4） |
| フェーズ3A | 入力は受け付けるが、送信（検索ボタン・Enter）は無効化される。自律行動がフォームに値を自動入力する演出は [ui/phase_transitions.md](phase_transitions.md) で扱う |

## 3. 検索結果一覧（SC-SEARCH-02）

### 3.1 配置

メインビューポート中段左側、幅 480px（論理基準）。上端に件数表示・ソート切替、下部にページング／無限スクロール制御を配置する。

```
┌─ 結果一覧 ─────────────────────────────┐
│ ヒット件数: 7件  ソート: [▼ 出願日 ↓] │
├─────────────────────────────────────────┤
│ ┌─ ResultRow（選択中）────────────────┐ │
│ │ [商標]  商願2024-048215             │ │
│ │ 九十九屋                            │ │
│ │ 山瀬 彩（個人） / 2024-04-15 / 審査中│ │
│ └─────────────────────────────────────┘ │
│ ┌─ ResultRow ────────────────────────┐ │
│ │ [商標]  登録第6890123号             │ │
│ │ 九十九里の風                        │ │
│ │ 九十九里観光協会 / 2019-06-20 / 登録│ │
│ └─────────────────────────────────────┘ │
│                                         │
│ ... (件数に応じて続く)                  │
│                                         │
├─────────────────────────────────────────┤
│ 1 / 1 ページ（全 7 件）                 │
└─────────────────────────────────────────┘
```

### 3.2 結果行（ResultRow）のレイアウト

各 `ResultRow` は `RecordCard` 系（[design_system.md §3.4](design_system.md#34-カード)）をベースとした 3 行構成。

| 行 | 表示項目 | スタイル |
|----|---------|---------|
| 1 行目 | 種別バッジ（`Badge`）＋ 表示ID（`displayId`） | バッジは法域別の色（特許=`--color-accent-ai` / 商標=`--color-accent-wakakusa` / 意匠=`--color-accent-shu` の**淡色**、`--radius-pill`）。`displayId` は `--font-mono` `--font-size-sm` |
| 2 行目 | タイトル（`title`） | `--font-mincho` `--font-size-md` `--color-ink-primary`。1 行省略、溢れた場合 `...` |
| 3 行目 | 出願人 ／ `filingDate` ／ `status` | `--font-gothic` `--font-size-xs` `--color-ink-secondary`。区切りは「 / 」（全角・前後 `--space-1`） |

- `ResultRow` の高さ: 88px（3 行 × 約 28px ＋ 内側パディング `--space-3`）
- 区切り: 行間に `--border-subtle`
- 内側パディング: 縦 `--space-3`、左右 `--space-4`

**状態**:
- `:hover` — 背景 `--color-bg-base-soft`、`--shadow-card` を強めに
- 選択中 — 左端に `--color-accent-ai` 3px の縦線 + 背景 `--color-bg-base-soft`
- `:focus-visible` — `--color-cool-cyan` 2px アウトライン（検索窓UI内部のため寒色可）

### 3.3 ソート・件数表示

- デフォルト: 出願日降順（[search_database_spec.md §3.3](../search_database_spec.md#33-検索結果の表示順)）
- ユーザー切替可能なソート: 出願日昇順（サブストーリー発見用）／ 登録日降順
- **ソート変更時の確認**: [.claude/skills/ui-jpplatpat.md](../../.claude/skills/ui-jpplatpat.md) §注意「検索結果の表示順がゲーム体験に影響するため、ソート順の変更はユーザーに確認すること」に従い、ユーザーのアクティブなソート切替時のみ表示。ゲーム内演出（フェーズ遷移・自律行動）による変更時は確認不要
- 件数表示: 「ヒット件数: N 件」。0 件時は §3.5 の空状態

### 3.4 ノイズ結果の扱い（フェアプレイ原則）

- ノイズレコード（役割 `noise`）は通常の `ResultRow` と視覚的に**区別しない**。[.claude/skills/ui-jpplatpat.md](../../.claude/skills/ui-jpplatpat.md) §注意「ノイズ結果も含め、すべての検索結果をクリック可能にすること」を厳守
- ノイズの表示位置は結果一覧の末尾寄り（[search_database_spec.md §3.3](../search_database_spec.md#33-検索結果の表示順)「目立ちすぎず、見逃さない位置」）
- **例外（フェーズ2.5 のみ）**: B-04（R-DSX-01 AIエージェント用アバター画像）が会長の「着替えろ」指示と連動して強調される。強調方法は結果一覧末尾への固定配置 + 控えめな `--color-accent-shu` 3px の左縦線（選択中マークと区別するため `--color-accent-shu` を使用）。詳細演出は [ui/phase_transitions.md](phase_transitions.md)

### 3.5 空状態・ローディング・エラー

[design_system.md §4.1〜§4.3](design_system.md#4-状態表現ルール) を踏襲。

| 状況 | 表現 |
|------|------|
| ヒット 0 件 | 中央にルーペアイコン + 「該当する記録はありません」+ 提案文言「検索条件を変更してください」 |
| 検索中 | `ResultRow` のスケルトンを 3 件表示（`--color-bg-base-soft` のブロック + 微シマー）|
| IPC通信失敗 | 中央に `--color-accent-shu` のアイコン + 「検索に失敗しました。もう一度お試しください」+ [再試行]ボタン（`Button primary`）|

### 3.6 クリック時の遷移

- `ResultRow` クリック / Enter → レコード詳細領域（§4）に該当レコードをロードし展開表示
- 結果一覧の選択状態は維持される（右側の詳細と結果一覧は同時に視認可能）
- 選択中のレコードが次の検索操作で結果に含まれなくなった場合、レコード詳細領域は空状態（§4.1.5）に戻る

## 4. レコード詳細

結果一覧で選択された 1 件のレコードを、書誌事項と法域別タブで表示する領域。幅 800px（論理基準）、高さはビューポートに追従。スクロール可能。法域により異なるタブ構成を持つが、共通骨格（書誌事項サマリ＋タブバー＋タブ本文＋📌ピン留めボタン）を共有する。

本節は §4.0 共通レイアウトを先に定義し、§4.1（特許）・§4.2（商標）・§4.3（意匠）で法域別の詳細を記述する。

### 4.0 共通レイアウト

```
┌─ レコード詳細 ──────────────────────────────────────────┐
│ ┌─ 書誌事項サマリ ─────────────────────────────────┐   │
│ │ [種別バッジ] 表示ID                              │   │
│ │ タイトル（大）                                   │   │
│ │ 出願人 / 出願日 / 登録日 / 状態                  │   │
│ └──────────────────────────────────────────────────┘   │
│ ┌─ タブバー ────────────────────────────────────┐     │
│ │ [書誌事項] [クレーム] [明細書] [経過情報]       │     │
│ └───────────────────────────────────────────────┘     │
│ ┌─ タブ本文（スクロール領域）──────────────────┐       │
│ │                                                │       │
│ │ 〔選択中タブの内容〕                            │       │
│ │                                                │       │
│ │ 各フィールド行の右端に 📌 ピン留めボタン        │       │
│ │                                                │       │
│ └────────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────┘
```

#### 4.0.1 書誌事項サマリ（全法域共通ヘッダー）

| 行 | 表示項目 | スタイル | ピン留め |
|----|---------|---------|---------|
| 1 | 種別バッジ＋`displayId` | バッジ: §3.2 と同配色。`displayId`: `--font-mono` `--font-size-base` | 📌（`displayId`） |
| 2 | タイトル（`title` / `markText` / `article`） | `--font-mincho` `--font-weight-demibold` `--font-size-xl` `--color-ink-primary` | 📌（タイトル） |
| 3 | 出願人＋`filingDate`＋`registrationDate`＋`status` | `--font-gothic` `--font-size-sm` `--color-ink-secondary`。区切りは「 / 」 | 📌（各項目ごと） |

- サマリー領域の高さ: 約 140px
- 内側パディング: `--space-5`
- 下端に `--border-subtle`

#### 4.0.2 タブバー

[design_system.md §3.3](design_system.md#33-タブ) のタブ仕様に従う。法域ごとのタブ構成は §4.1〜§4.3 を参照。

- タブバー高さ: 40px
- アクティブタブ下線: `--color-cool-cyan` 2px（検索窓UI内部のため寒色可）
- 非アクティブタブ文字色: `--color-ink-primary` を不透明度 60%
- フォント: `--font-gothic` `--font-size-sm` `--font-weight-medium`
- キーボード: `←` `→` でタブ移動（[design_system.md §5.1](design_system.md#51-キーボードナビゲーション)）

#### 4.0.3 タブ本文（スクロール領域）

- 内側パディング: `--space-5`
- スクロールバー: [design_system.md §3.7](design_system.md#37-その他) のカスタムスタイル（細身、`--color-ink-secondary` の thumb）
- 各フィールドは「ラベル（左）＋値（右）」の 2 カラムレイアウト
  - ラベル列幅: 140px 固定、`--font-gothic` `--font-size-sm` `--font-weight-medium` 右寄せ
  - 値列: 残り幅、`--font-mincho` `--font-size-base` `--color-ink-primary` 左寄せ
  - 各行の右端（値列のさらに右）に 📌 ピン留めボタン（`IconButton`、幅 32px）
  - 行間: `--space-3`、行下の罫線: `--border-subtle`

#### 4.0.4 ピン留めボタン（📌）の仕様

[game_design_spec.md §3.5.1](../game_design_spec.md#351-調査ボードinvestigation-board-mvp) の事実カード抽出機能の UI 実装。

- 見た目: カスタム SVG（[design_system.md §7](design_system.md#7-アイコン-イラストシステム) の原則に従い、絵文字ではなく SVG を使用。ただし本書では可読性のため 📌 で例示）
- サイズ: 32px 正方形（`IconButton`、高さ 40px タップ領域確保は [design_system.md §3.1](design_system.md#31-ボタン) 準拠で内側パディングによる）
- 配置: 各フィールド行の右端、値列の末尾に inline
- 状態:
  - 未ピン留め — 墨線のみのアウトライン
  - ピン留め済み — `--color-accent-wakakusa` の塗りつぶし + レコード詳細内のハイライト背景 `rgba(122, 158, 84, 0.1)`（[game_design_spec.md §3.5.1](../game_design_spec.md#351-調査ボードinvestigation-board-mvp)「既にピン済みのフィールドはレコード詳細内でハイライト表示」）
  - `:focus-visible` — `--color-cool-cyan` 2px アウトライン
  - `:disabled`（フェーズ3A 読み取り専用時）— 不透明度 40%
- 動作: クリック → 該当フィールドの値を事実カードとして調査ボードへ送信
- フィードバック: [design_system.md §4.4](design_system.md#44-成功フィードバック) のピン留め成功演出（該当フィールドに `--color-accent-wakakusa` の一瞬のハイライト + ピンアイコン出現）。詳細な送信先の事実カード色分けは [ui/investigation_board.md](investigation_board.md)（Task 3-8）で定義
- アクセシビリティ: `aria-label="{フィールド名} を事実カードとしてピン留め"`、`aria-pressed` で状態を伝達

#### 4.0.5 空状態（選択中レコードなし）

結果一覧で何も選択されていない場合、または検索結果が 0 件の場合:

- 中央に薄い罫線の矩形＋「レコードを選択してください」の案内文
- フォント: `--font-gothic` `--font-size-base` `--color-ink-secondary`
- ゲーム内文言は [CLAUDE.md](../../CLAUDE.md)「コードスタイル」に従い `src/renderer/data/ui_strings.json` から読み込む

#### 4.0.6 法域別タブ構成の一覧

| SC-ID | 法域 | タブ構成 | 根拠 |
|------|------|---------|------|
| SC-SEARCH-03 | 特許／実用新案 | 書誌事項 / 特許請求の範囲 / 明細書 / 経過情報 | [search_database_spec.md §1.2](../search_database_spec.md#12-特許レコードpatentrecord) |
| SC-SEARCH-04 | 商標 | 書誌事項 / 指定商品・区分 / 経過情報 | [search_database_spec.md §1.3](../search_database_spec.md#13-商標レコードtrademarkrecord) |
| SC-SEARCH-05 | 意匠 | 書誌事項 / 意匠画像 / 分類 / 経過情報 | [search_database_spec.md §1.4](../search_database_spec.md#14-意匠レコードdesignrecord) |

### 4.1 特許／実用新案（SC-SEARCH-03）

#### 4.1.1 書誌事項タブ

| ラベル | 値の出典（`PatentRecord`） |
|-------|---------------------------|
| 発明名称 | `title` |
| 出願番号／特許番号 | `displayId` |
| 出願人 | `applicant` |
| 発明者 | `inventor` |
| 出願日 | `filingDate` |
| 登録日 | `registrationDate` |
| 状態 | `status` |
| IPC分類 | `ipcClassification`（`--font-mono`）|

#### 4.1.2 特許請求の範囲タブ

- `claims` の内容を整形表示
- 構成要件 `(A)` `(B)` `(C)` ... ごとに 1 段落として改行
- 各構成要件の段落の右端に 📌 ピン留めボタンを配置（照合ビュー（Task 3-10）での対比に使用）
- フォント: `--font-mincho` `--font-size-base` `--line-height-base`
- **補正履歴がある場合**（例: R-PT3-01）: タブ上部にトグル「登録後（補正済み）／出願時（補正前）」を配置。経過情報タブとの連動は [ui/cross_reference_view.md](cross_reference_view.md)（Task 3-10）で扱う

#### 4.1.3 明細書タブ

`specification` の各フィールドを見出し＋本文のブロックで表示。

| ブロック見出し | 値 |
|-------------|-----|
| 技術分野 | `specification.technicalField` |
| 課題 | `specification.problem` |
| 解決手段 | `specification.solution` |
| その他の実施形態 | `specification.otherEmbodiments`（存在時のみ。Option B 等） |
| 先行技術 | `specification.priorArtSection`（存在時のみ） |

- 見出し: `--font-gothic` `--font-size-md` `--font-weight-medium`
- 本文: `--font-mincho` `--font-size-base` `--line-height-base`
- 各ブロック右端に 📌 ピン留めボタン

#### 4.1.4 経過情報タブ

`prosecutionHistory.events` を時系列テーブルで表示。J-PlatPat 風の「経過情報」想起（[design_system.md §9.1](design_system.md#91-想起させる要素do)）を担う核心タブ。

| 列 | 値 | スタイル |
|----|-----|---------|
| 日付 | `date` | `--font-mono` `--font-size-sm` |
| イベント種別 | `type` | `--font-gothic` `--font-size-sm` `--font-weight-medium` |
| 詳細 | `detail` | `--font-mincho` `--font-size-sm` `--line-height-base` |
| 📌 | ピン留めボタン | 各行 |

- 行ごとに `--border-subtle`
- **名義変更イベント**（type: `名義変更`）は行背景を `rgba(198, 107, 60, 0.08)`（`--color-card-claim` 薄色）で強調。B-03 等のノイズ伏線の核心回収ポイント

### 4.2 商標（SC-SEARCH-04）

#### 4.2.1 書誌事項タブ

| ラベル | 値の出典（`TrademarkRecord`） |
|-------|------------------------------|
| 商標 | `markText` |
| 出願番号／登録番号 | `displayId` |
| 出願人／権利者 | `applicant` |
| 出願日 | `filingDate` |
| 登録日 | `registrationDate` |
| 状態 | `status` |
| 更新状態 | `renewalStatus`（存在時のみ） |

#### 4.2.2 指定商品・区分タブ

- 上部に区分バッジ群: `niceClassification` の各番号を `Badge`（`--radius-pill`）で表示（例: `[30]` `[43]`）
- 本文: `designatedGoods`（文字列）を句読点で分割しリスト表示
- 各区分バッジ・各指定商品項目の右端に 📌 ピン留めボタン
- 複数区分がある場合は区分ごとに見出しを分け、該当する指定商品をグループ化して表示

#### 4.2.3 経過情報タブ

商標は `prosecutionHistory` がオプションのためフィールドが存在しない場合がある。存在する場合は §4.1.4 と同じ仕様で表示。存在しない場合はタブ自体を非表示にする。

### 4.3 意匠（SC-SEARCH-05）

#### 4.3.1 書誌事項タブ

| ラベル | 値の出典（`DesignRecord`） |
|-------|----------------------------|
| 物品名 | `article` |
| 意匠登録番号 | `displayId` |
| 出願人 | `applicant` |
| 創作者 | `creator` |
| 出願日 | `filingDate` |
| 登録日 | `registrationDate` |
| 状態 | `status` |
| 意匠分類 | `designClassification`（`--font-mono`） |
| 部分意匠 | `isPartialDesign` が true の場合「部分意匠」バッジを表示＋`partialDesignNote` を補足 |
| 関連意匠元 | `relatedDesignOf` が存在する場合、本意匠の `displayId` へのリンク（クリックで遷移） |

#### 4.3.2 意匠画像タブ

- 中央に大きな画像ビューア（最大 720×560px）。`imageRef` を `<img>` で表示（`@1x` / `@2x` は [design_system.md §10.3.3](design_system.md#1033-ラスター画像) に従う）
- 画像下部に操作バー:
  - ズームイン／ズームアウト（`IconButton`、80%〜400%）
  - 実線／破線切替（部分意匠の場合のみ。実線＝保護対象、破線＝参考部分）
  - 📌 ピン留めボタン（画像全体を事実カードとしてピン留め）
- **制約**: パララックス・3D 回転・画面全体のズーム効果は禁止（[design_system.md §6.6](design_system.md#66-禁止事項) / §5.4）。ここでのズームは画像ビューア内のラスタースケーリングに限定
- 照合ビュー（Task 3-10）のビジュアル対比モードへの遷移リンクは本書 §4.3.2 内では扱わず、[ui/cross_reference_view.md](cross_reference_view.md) で定義

#### 4.3.3 分類タブ

- 意匠分類コード（`designClassification`）を大きく表示（`--font-mono` `--font-size-xl`）
- 同一分類に属する他の意匠レコードへのリンク一覧（最大 10 件、出願日降順）。クリックで当該レコードに遷移
- 分類コードに 📌 ピン留めボタン

#### 4.3.4 経過情報タブ

§4.1.4 と同仕様。`prosecutionHistory` が存在しない意匠レコードではタブを非表示。

## 5. 検索履歴パネル（SC-SEARCH-06）

### 5.1 配置と開閉

ヘッダー右の履歴アイコンまたは `Alt+H` で開閉するドロワー形式。メインビューポート右端から左へ幅 480px のパネルがスライドイン（`--duration-base` / `--ease-decelerate`）し、結果＋詳細領域の上に `--z-dropdown` で重なる。

```
┌─ 履歴ドロワー（幅 480px）───────────────┐
│ 検索履歴                        [× 閉じる] │
├─────────────────────────────────────────┤
│ ┌─ HistoryItem ───────────────────────┐ │
│ │ 2026-04-15 14:32                    │ │
│ │ 出願人: ツクモ  キーワード: —      │ │
│ │ 種別: 全種別  ヒット: 3件           │ │
│ │ [再実行] [フォームへ編集]            │ │
│ └─────────────────────────────────────┘ │
│ ... 直近 50 件（スクロール）            │
├─────────────────────────────────────────┤
│ [履歴をすべて消去]                       │
└─────────────────────────────────────────┘
```

### 5.2 HistoryItem のレイアウト

| 行 | 表示項目 | スタイル |
|----|---------|---------|
| 1 | 実行日時 | `--font-mono` `--font-size-xs` `--color-ink-secondary` |
| 2 | 各フィールドの入力値（空フィールドは `—`） | `--font-gothic` `--font-size-sm` |
| 3 | 種別切替 ／ ヒット件数 | `--font-gothic` `--font-size-xs` `--color-ink-secondary` |
| 4 | 操作ボタン 2 個 | `Button ghost` ×2 |

- 背景: `--color-bg-base-soft`
- 境界: `--border-hairline`
- 内側パディング: `--space-3`
- アイテム間マージン: `--space-2`
- `:hover` — `--shadow-card` を強めに

### 5.3 操作

| 操作 | 動作 |
|------|------|
| 再実行 | そのままの検索条件で再検索を実行し、検索フォーム欄にも値を書き戻す。結果領域が更新される |
| フォームへ編集 | 検索条件をフォームに書き戻すだけで、検索は実行しない（プレイヤーが部分編集できる） |
| HistoryItem クリック | 「フォームへ編集」と同等 |
| 履歴をすべて消去 | 確認ダイアログ（[design_system.md §4.5](design_system.md#45-確認ダイアログ) の「destructive」）→ 履歴を全削除 |

### 5.4 データ仕様

- 保持件数: 最新 50 件（超過時は古いものから削除）
- 同一検索条件の連続実行は 1 件にマージ（最新の実行日時のみ更新）
- セーブデータへの永続化はスコープ外。エピソード中のみ保持するか、セーブデータに含めるかは [technical_design.md §6 セーブ/ロード](../technical_design.md)（Task 4-5）で確定する
- フェーズ遷移で履歴がリセットされるかは [ui/phase_transitions.md](phase_transitions.md)（Task 3-5）で確定する

### 5.5 フェーズ別の挙動

| フェーズ | 挙動 |
|---------|------|
| フェーズ1-2 / 3B | 通常の開閉可能 |
| フェーズ2.5 | 通常 |
| フェーズ3A | 開閉不可（`Alt+H` 無効化）。既に開いていた場合は閉じる |

## 6. 画面遷移

検索画面内の遷移は「結果一覧 ↔ レコード詳細」の相互選択と、タブ切替・履歴ドロワー開閉のみ。検索画面 ↔ ノベルパートの遷移は [ui/phase_transitions.md](phase_transitions.md)（Task 3-5）で扱う。

```mermaid
flowchart LR
    FORM[SC-SEARCH-01 検索フォーム]
    RESULTS[SC-SEARCH-02 結果一覧]
    DETAIL03[SC-SEARCH-03 特許詳細]
    DETAIL04[SC-SEARCH-04 商標詳細]
    DETAIL05[SC-SEARCH-05 意匠詳細]
    HISTORY[SC-SEARCH-06 履歴ドロワー]

    FORM -->|検索実行| RESULTS
    RESULTS -->|特許選択| DETAIL03
    RESULTS -->|商標選択| DETAIL04
    RESULTS -->|意匠選択| DETAIL05
    DETAIL03 -->|引用文献リンク| DETAIL03
    DETAIL05 -->|関連意匠リンク| DETAIL05
    FORM <-->|Alt+H| HISTORY
    HISTORY -->|再実行| RESULTS
    HISTORY -->|フォームへ編集| FORM
```

**レコード詳細間の遷移**:
- 特許の経過情報タブの引用文献リンク → 該当する特許レコード詳細へ遷移（結果一覧の選択状態も更新）
- 意匠の関連意匠元リンク → 該当する本意匠レコード詳細へ遷移
- これらの遷移はレコード詳細領域内のみで発生し、履歴にも追加される（操作種別「リンク遷移」）

## 7. J-PlatPat との類似度チェック

本画面設計が [design_system.md §9 J-PlatPat風UIとブランドの整合規則](design_system.md#9-j-platpat風uiとブランドの整合規則) の DO / DONT に準拠していることを明示する。

| 項目 | 本書での扱い | 判定 |
|------|-------------|------|
| 2段階構造（一覧→詳細） | §3 結果一覧 → §4 レコード詳細 | DO 準拠 |
| フィールド指定型 | §2.2 の 5 フィールド + 種別切替（完全自由入力なし） | DO 準拠 |
| 書誌情報の密度 | §4.0.1 書誌事項サマリ 3 行構成、§4.1〜§4.3 の高密度テーブル | DO 準拠 |
| 経過情報タブ | §4.1.4 で時系列テーブル | DO 準拠 |
| 分類コード英数字表記 | 種別切替・検索フォーム・書誌事項サマリで `--font-mono` | DO 準拠 |
| 配色 | §2・§3・§4 で `--color-bg-base` + `--color-ink-primary` + 和装アクセント。寒色は検索フォーム入力フォーカス・タブ下線・結果行 `:focus-visible` のみ | DONT 回避 |
| タイポ | 游明朝（本文・タイトル）+ 游ゴシック（UIラベル）+ Roboto Mono（記号） | DONT 回避 |
| ロゴ | §1.3 ヘッダー左で「検索探偵パテ太郎」オリジナル。J-PlatPat ロゴ不使用 | DONT 回避 |
| フォーム枠線 | `--border-hairline` 墨色 | DONT 回避 |
| 余白 | §2.2 の縦 `--space-4`、§4 の `--space-5` など装丁美学的に広め | DONT 回避 |
| 実画面・実ロゴ・実配色の埋め込み | なし | DONT 回避 |
| 「J-PlatPat」の直接表記 | 本書と関連仕様リンク内のメタ言及のみ。ゲーム内UIでは一切使用しない | DONT 回避 |

## 8. 解像度対応チェックリスト

[design_system.md §10.5](design_system.md#105-デザイン時チェックリスト) のチェックリストを本書の全要素について確認済み。以下は特記事項。

- [x] 全座標・サイズが整数 px（§1.2 論理基準 1280×976、§2 フォーム 240px 高、§3 結果行 88px 高、§5 ドロワー 480px 幅 等）
- [x] `vw` / `vh` 未使用。結果一覧・レコード詳細のカラム分割は固定 px（480 / 800）
- [x] アイコン（ルーペ・📌・×・タブ等）は全て SVG 想定
- [x] 意匠画像（§4.3.2）のラスター画像は `@1x` / `@2x` バリアント必須
- [x] 結果行・レコード詳細の境界線は `--border-hairline` / `--border-subtle`（1px 整数）
- [x] 履歴ドロワーのスライドインは `transform: translateX()` を整数 px で実装

## 9. a11y 補足

[design_system.md §5.6](design_system.md#56-a11y-最低限ルール) の全画面共通ルールに加え、検索画面では以下を守る。

- 検索結果一覧は `role="list"`、各 `ResultRow` は `role="listitem"` + `aria-selected` で選択状態を伝える
- レコード詳細のタブバーは `role="tablist"` + 各タブ `role="tab"` + `aria-controls` で WAI-ARIA タブパターンに準拠
- 📌 ピン留めボタンは `aria-pressed` で状態を伝達し、スクリーンリーダー読み上げは「{フィールド名} をピン留め」/「{フィールド名} のピン留めを解除」
- 種別バッジの色分けは色のみに意味を持たせない（必ず「特許」「商標」「意匠」のテキストを併記）
- 検索フォームの全フィールドに `<label>` を関連付ける（視覚ラベルと同一）

## 変更履歴

| 日付 | 変更内容 |
|------|---------|
| 2026-04-11 | 初版（スタブ）作成。ui_spec.md 分割に伴う新設 |
| 2026-04-11 | 初版記入。§1 画面全体レイアウト〜§9 a11y 補足までを実装レベル（ワイヤーフレーム相当）で記入。`design_system.md`（デザイントークン・共通コンポーネント・解像度対応）、`search_database_spec.md`（レコード型・検索ロジック）、`game_design_spec.md §3.1/§3.2/§3.3/§6.1/§6.2`、`.claude/skills/ui-jpplatpat.md`（類似度方針）を上流正本として参照。ステータスを「スタブ」→「記入中」に更新。本ファイルは [CLAUDE.md「設計書サイズ管理ルール」](../../CLAUDE.md) の 500 行上限目安を超過しているが、検索画面群（SC-SEARCH-01〜06）のワイヤーフレーム記述が互いに密結合しており、分割するとレイアウト整合の参照コストが増すため単一ファイル運用を維持する。次回レビュー時（§4 レコード詳細が法域別に肥大した場合）に patent_record / trademark_record / design_record への分割を検討する |
| 2026-04-12 | 全セクション（§1〜§9）の記入完了を確認。ステータスを「記入中」→「記入済み」に更新 |

