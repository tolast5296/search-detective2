# 検索探偵パテ太郎

## 主要ドキュメント

### ドキュメントマップ
```
docs/
├── game_design_spec.md          — ゲーム設計仕様書（ハブ文書）[確定]
├── foreshadowing_management.md  — 伏線管理表 [確定]
├── glossary.md                  — 用語集（正式用語・表記揺れ対応表）
├── dependency_map.md            — 文書間依存関係マップ
├── design_roadmap.md            — 設計書充実ロードマップ
├── implementation_progress.md   — 実装フェーズ進捗トラッカー（マイルストーン別Issue進捗）
├── issue_management.md          — GitHub Issue管理要領（実装フェーズのタスク管理規約）
├── testing_guide.md             — テスト管理要領（作成・実行・フィードバック規約）
├── 仕様書.md                    — 文書案内インデックス（非正本）
├── brand_concept.md             — ブランドコンセプト（ビジュアル × マーケティング統合・ハブ文書）[Phase 3 Task 3-0 確定]
├── episodes/
│   ├── episode1.md              — 第1話「看板娘の名前」詳細設計
│   ├── episode2.md              — 第2話「二番煎じの味」（特許基礎）詳細設計
│   ├── episode3.md              — 第3話「聞きたかった答え」（特許応用）詳細設計
│   ├── episode4.md              — 第4話「もうひとつの顔」（意匠）詳細設計
│   └── episode5.md              — 第5話（クライマックス）詳細設計
├── evaluation/
│   ├── evaluation_guide.md              — 【話単位】エピソード評価手順書（v4.1、評価基準）
│   ├── evaluation_checklist_template.md — チェックリストテンプレート（evaluation_guideから分離）
│   ├── evaluation_results.md            — 【話単位】評価結果テンプレート
│   ├── evaluation_results_202604071300.md — 全エピソード評価結果（2026-04-07実施）
│   ├── game_evaluation_guide.md         — 【作品全体】ゲーム評価手順書（MDA+PLAY+ミステリー固有軸、180点）
│   ├── game_evaluation_template.md      — 【作品全体】ゲーム評価報告書テンプレート
│   ├── game_evaluation_results_202604110741.md — 【作品全体】ゲーム評価結果（2026-04-11実施、158/180点・判定A）
│   ├── game_evaluation_results_202604120930.md — 【作品全体】ゲーム評価結果（2026-04-12実施、172/180点・判定S）
│   ├── document_management_evaluation.md — 文書管理方法の評価レポート（第1回、2026-04-04/05実施）
│   ├── document_management_evaluation_v2.md — 文書管理方法の評価レポート（第2回、2026-04-12実施、4.5/5.0）
│   ├── evaluation_results_202604091155.md   — 全エピソード評価結果（2026-04-09実施）
│   ├── implementation_readiness_evaluation.md — 実装フェーズ移行準備評価（第1回、判定B）
│   └── implementation_readiness_evaluation_v2.md — 実装フェーズ移行準備評価（第2回、判定A）
├── technical_design.md          — 技術設計書（ハブ文書、全セクション記入済み）
├── tech/
│   ├── architecture.md          — アーキテクチャ概要（3層構成・ディレクトリ構造・IPC境界図）
│   ├── ipc_design.md            — IPC設計（全8チャンネル定義・Preload API・型定義）
│   ├── state_management.md      — 状態管理（§4.0 方式選定: Zustand採用、§4.1-4.3 スキーマ詳細 記入済み）
│   ├── save_load.md             — セーブ/ロード設計（SaveDataスキーマ・スロット方針・マイグレーション・IPCチャンネル）
│   ├── data_flow.md             — データフロー（全主要操作のシーケンス図）
│   └── build_deploy.md          — ビルド・デプロイ設計（electron-vite・パスエイリアス・Steam）
├── search_database_spec.md      — 検索データベース設計書（ハブ文書）[文書体系管理 確定]
├── records/
│   ├── ep1_records.md           — 第1話レコード詳細（商標）
│   ├── ep2_records.md           — 第2話レコード詳細（特許基礎）
│   ├── ep3_records.md           — 第3話レコード詳細（特許応用）
│   ├── ep4_records.md           — 第4話レコード詳細（意匠）
│   ├── ep5_records.md           — 第5話レコード詳細（全法域収束）
│   └── cross_episode_records.md — 横断レコード（ノイズB-xx / 暗の誘導D-xx）
├── ui_spec.md                   — UI詳細仕様書（ハブ文書、§1 画面一覧記入済み）
├── ui/
│   ├── design_system.md         — UI全体方針・デザインシステム（全画面共通）スタブ
│   ├── search_screens.md        — 検索画面群（SC-SEARCH-01〜06）スタブ
│   ├── novel_screens.md         — ノベルパート画面（SC-STORY-01, 02）スタブ
│   ├── phase_transitions.md    — フェーズ別UI変化スタブ
│   ├── component_tree.md        — Reactコンポーネント設計スタブ
│   ├── responsive_a11y.md       — レスポンシブ・a11yスタブ
│   ├── investigation_board.md   — 調査ボードUI（SC-REASON-01）スタブ
│   ├── hypothesis_panel.md      — 仮説パネルUI（SC-REASON-02）スタブ
│   ├── cross_reference_view.md  — 照合ビューUI（SC-REASON-03〜05）スタブ
│   ├── rebuttal_phase.md        — 反論フェーズUI（SC-REASON-06）スタブ
│   └── investigation_report.md  — 調査レポートUI（SC-RESULT-01）スタブ
└── asset_list.md                — アセット管理表（テンプレート）
scripts/
├── check_foreshadowing.sh       — 伏線整合性チェック
├── check_cross_references.sh    — 相互参照（リンク・セクション番号）チェック
├── check_glossary_terms.sh      — 用語表記チェック（ファイル指定 or 全件）
├── check_glossary_compliance.sh — 用語表記一括チェック（全ドキュメント）
├── check_record_ids.sh          — レコード管理ID一意性・形式・マスタ整合チェック
├── check_record_references.sh   — レコード間参照の存在確認
├── check_substories.sh          — サブストーリー参加レコードのSS-ID整合チェック
├── check_anchor_references.sh   — GFMアンカー参照の有効性チェック
├── check_undecided_consistency.sh — 未決定事項ステータス整合チェック
├── check_record_fields.sh       — レコードフィールド形式チェック
├── check_scope_sync.sh          — MVP/Extendedスコープ同期チェック
├── check_all.sh                 — 全チェック一括実行（--quick / --verbose）
├── get_episode_context.sh       — エピソード関連情報の一括抽出
├── get_change_checklist.sh      — 変更シナリオ別チェックリスト抽出
├── get_undecided_status.sh      — 未決定事項ステータス抽出
├── prepare_episode_edit.sh      — エピソード編集準備（上記の合成）
├── get_roadmap_progress.sh      — ロードマップ進捗確認・手戻り影響分析
├── get_implementation_progress.sh — 実装フェーズ進捗確認（マイルストーン別・次の着手可能Issue）
├── sync_implementation_progress.sh — 進捗トラッカーGitHub同期（Issue状態→チェックボックス自動更新）
├── check_file_size.sh           — ソースファイル行数チェック（200行/300行閾値）
└── check_code.sh                — コード品質チェック一括実行（typecheck/lint/test/行数）
```

### 設計書サイズ管理ルール
- 1ファイル500行を上限目安。超えたら分割を検討
- エピソード詳細は必ず episodes/ 配下の個別ファイルに記載（game_design_spec.md には入れない）
- 同じ情報を複数ファイルに書かない。ポインタ（リンク）で参照する
- 未決定事項のステータス管理は game_design_spec.md セクション7 に一元化

### タスク別ガイド
- .claude/skills/ — タスク別ガイド（エピソード設計、仕様書レビュー、Electron機能追加等）

### ロードマップ進捗
- セッション開始時に `bash scripts/sync_implementation_progress.sh --local` を実行し、進捗トラッカーのサマリーを最新化すること（`GITHUB_TOKEN` がある場合は `--local` なしでAPI同期も可）
- セッション開始時に `bash scripts/get_implementation_progress.sh` を実行し、実装フェーズの進捗と次の作業を確認すること
- Issue探索時は `bash scripts/get_implementation_progress.sh --next` の出力を起点とし、候補の先頭から `status:in-progress` / `status:review` ラベルがないIssueを選ぶこと。GitHub APIでの全件スキャンは候補が空の場合のみ行う
- セッション開始時に `bash scripts/check_all.sh --quick` を実行し、設計書の整合性を確認すること
- 実装フェーズの進捗管理は `docs/implementation_progress.md` で行う（運用ルールは `docs/issue_management.md` §8.4 参照）
- 設計書の進捗管理は `docs/design_roadmap.md` の進捗トラッカーで行う
- マイルストーン達成時はチェックボックスを更新してコミットすること
- 完了済みPhaseの成果物を修正する場合は `bash scripts/get_roadmap_progress.sh --rework <Phase番号>` で影響範囲を確認し、影響を受けるマイルストーンをuncheckedに戻すこと

### GitHub Issue 運用（実装フェーズ）
- 実装タスクはGitHub Issueで管理する。詳細は `docs/issue_management.md` を参照
- 詳細設計書は作成しない。代わりにIssueの受け入れ条件で完成状態を定義する
- Issue作成時は必ず「設計参照」セクションに関連する設計書のパスとセクション番号を記載すること
- ラベルは `scope:*`（必須・排他）、`type:*`（必須・排他）、`comp:*`（必須・複数可）を付与すること
- Issue間の依存関係は本文の「依存関係」セクションで `Blocked by` / `Blocks` を明示すること
- ブランチ名は `feat/issue-{番号}-{slug}` 形式とする
- **Issue着手前の排他チェック（必須）**: `status:in-progress` または `status:review` ラベルが付いているIssueには着手しないこと
- 着手時は `status:in-progress` を付与してから作業を開始すること
- PR作成後、`status:in-progress` → `status:review` へのラベル遷移を確認すること（GitHub Actionsで自動化）

## 言語
- ドキュメント、コミットメッセージ、PR、レビューコメントはすべて日本語で記述すること

## コミットメッセージ
- `type: 日本語説明` 形式で記述すること
- typeは以下から選択:
  - `feat:` — 新機能
  - `fix:` — バグ修正
  - `refactor:` — リファクタリング（機能変更なし）
  - `test:` — テスト追加・修正
  - `chore:` — ビルド・設定・依存関係
  - `docs:` — ドキュメント変更
- 1行目は変更内容の要約（50文字以内目安）
- 必要に応じて空行を挟んで補足説明を記載
- Issue対応の場合、コミットメッセージに `refs #番号` を含めること
  - `refs #番号` — Issueへの参照リンクを作成（自動クローズしない）。コミットメッセージではこちらを使用
  - コミットメッセージの `closes` はSquash merge運用では機能しないため使わない
  - Issueの自動クローズは**PR本文の `Closes #番号`** で行う（次節「PRレビュー・マージルール」参照）
- 例:
  - `feat: Zustandストア基盤を実装（refs #10）`
  - `fix: 検索フィルタリングのバグを修正（refs #12）`
  - `chore: husky + lint-stagedを導入`

## PRレビュー・マージルール
- mainブランチへの直接pushは禁止（ブランチ保護）
- PRマージ要件: CI全ステップ通過 + 1名以上の承認
- マージ方法: Squash merge（1 PR = 1コミットでmainに入る）
- **PR本文に `Closes #番号` を必ず記載すること**（CIで自動チェックされる）
  - Squash merge時、GitHubはPR本文の `Closes #番号` / `Fixes #番号` を検出してIssueを自動クローズする
  - コミットメッセージ内の `closes` はSquash mergeでは機能しないため、必ずPR本文に書くこと
  - 複数Issueを閉じる場合は `Closes #42` / `Closes #43` のように1行ずつ記載
- Squash時のコミットメッセージはPRタイトルを使用すること
- PRタイトルもコミットメッセージ規約に準拠すること（例: `feat: 検索フィルタを実装`）
- レビュー観点:
  - 受け入れ条件の充足
  - PR本文に `Closes #番号` が記載されているか
  - 層間依存ルール違反がないか（ESLintで自動検出されない規約含む）
  - IPC境界のセキュリティ（contextIsolation維持）
  - pure function原則の遵守（logic/に副作用がないか）
  - テストの網羅性（受け入れ条件がテストに変換されているか）

## ドキュメント編集ルール
- エピソードファイル（episodes/*.md）は各ファイル独立の番号体系（## 1〜## 9 + 変更履歴）を使用すること。game_design_spec.md との対応はファイル冒頭の参照リンクで示す
- game_design_spec.md 本体のセクション構成・番号付けは変更しないこと
- 設計判断やステータスの変更は game_design_spec.md セクション7「未決定事項」に反映すること
- セクション7でステータスが「確定」の項目を変更する場合、必ずユーザーに確認すること
- エピソード編集時は `bash scripts/prepare_episode_edit.sh <N> [シナリオ]` で事前情報を取得すること
- エピソード内容・伏線を変更した後は `bash scripts/check_foreshadowing.sh` を実行して整合性を確認すること（PostToolUseフックでも自動実行）
- 変更の影響範囲は `bash scripts/get_change_checklist.sh <シナリオ>` で確認すること
- ドキュメント間の相互参照（セクション番号・ファイル参照）の整合性を維持すること
- 相互参照にはGFM自動生成アンカーを使用すること（例: `[セクション3.1](game_design_spec.md#31-コアメカニクスj-platpat風検索)`）。見出し変更時は参照元も更新すること
- 設計内容を変更した場合、対象ファイルの変更履歴セクションに日付・変更内容を記録すること
- docs/ 直下に新規 .md を追加した場合、必ず CLAUDE.md のドキュメントマップに追記すること
- `game_design_spec.md` / `foreshadowing_management.md` / `search_database_spec.md` / `evaluation_guide.md` / `brand_concept.md` / `CLAUDE.md` を更新した場合、`docs/仕様書.md` の導線更新要否を同時に確認すること

## 作業効率化
- 大量のテキストをコンテキストに読み込まないこと。ファイルの抽出・結合・置換は `sed`, `cat`, `cp` 等のシェルコマンドで直接ファイルに書き出し、結果を標準出力に流さない
- 大量のテキストを Write ツールで書き出さないこと。ハングアップの原因になる。Bash の heredoc（`cat <<'EOF' > file`）でセクションごとに分割して書き出すこと
- Read ツールは構造の把握や少量の確認に使い、大量のテキスト操作には使わない
- ドキュメント横断の情報収集には `scripts/` 配下の抽出スクリプトを使い、ファイル全体の読み込みを避けること

## 用語
- プロジェクト固有用語（おっふ、法域、TSUKUMO、九十九屋等）は `docs/glossary.md` の定義と表記ルールに従うこと

## 技術スタック
- Electron + React + TypeScript（ESM）
- パッケージマネージャ: pnpm
- ビルド: electron-vite

## 開発コマンド
- `pnpm dev` — 開発サーバー起動
- `pnpm build` — プロダクションビルド
- `pnpm test` — テスト実行
- `pnpm lint` — リント実行

## プロジェクト構造
- `src/main/` — メインプロセス（Node.js API、ファイルI/O、セーブデータ管理）
- `src/renderer/` — Reactアプリケーション（UI、ゲームロジック）
- `src/preload/` — preloadスクリプト（IPC橋渡しのみ）
- `src/common/` — プロセス間共有の型定義

## Electronセキュリティ
- `contextIsolation: true` を常に維持すること
- `nodeIntegration: false` を常に維持すること
- rendererからNode.js APIに直接アクセスしないこと（必ずpreload経由のIPC通信を使う）
- 新しいIPC通信を追加する場合、preloadにチャンネル定義を追加すること

## コードスタイル
- コンポーネントは関数コンポーネント + hooksで書くこと（classコンポーネント禁止）
- パスエイリアス: `@main/`, `@renderer/`, `@preload/`, `@common/` を使用すること
- ゲーム内テキスト（台詞、UI文言）はハードコードせず、`src/renderer/data/` 配下のJSONから読み込むこと

## コード構成ルール（並列開発対応）

### ファイル粒度
- コードファイルの上限目安: 200行（テストファイルは300行）。超えたら分割を検討すること
- コンポーネントファイル（.tsx）は1ファイル1コンポーネントを原則とする
  - 例外: 同コンポーネント専用の小さなサブコンポーネント（50行未満）は同一ファイル内に定義してよい
- ロジックファイル（`logic/*.ts`）は1ファイル1ドメインの原則。関連するpure functionsをまとめてよい
- 型定義ファイルは関連する型をまとめてよい（1ファイル複数export可）
- re-export用の `index.ts` は許可するが、ロジックを含めないこと

### ディレクトリ規約
- 既存のlayer-based構造（`components/`, `stores/`, `logic/`）を維持する
- `components/` 配下にはマイルストーン対応のfeatureサブディレクトリを設ける:
  ```
  src/renderer/components/
  ├── search/      # M1: 検索パート
  ├── novel/       # M2: ノベルパート
  ├── board/       # M3: 調査ボード
  ├── reasoning/   # M4-M6: 推理メカニクス
  ├── layout/      # M0: レイアウト（全featureをimport可）
  └── common/      # 共通UIコンポーネント
  ```
- カスタムhooksは `src/renderer/hooks/` に配置する

### import制約（依存方向ルール）
- パスエイリアス（`@main/`, `@renderer/` 等）を必ず使用すること（相対パスでのプロセス跨ぎ禁止）
- **プロセス間**（ESLintで自動チェック）:
  - `renderer/` → `main/`, `preload/` の直接import禁止（`window.api` 経由で通信）
  - `main/` → `renderer/`, `preload/` の直接import禁止
  - 各プロセスから `common/` へのimportは可
- **renderer内の層間**（ESLintで自動チェック）:
  - `logic/` → `components/`, `stores/`, `hooks/`, `react`, `zustand` の import禁止（pure function原則）
  - `stores/` → `components/`, `hooks/` の import禁止
  - `hooks/` → `components/` の import禁止
  - `stores/` → `logic/` は可（アクション内でpure function呼び出し）
- **feature間**（規約で管理）:
  - 異なるfeature間の直接import禁止（`components/common/` 経由のみ許可）
  - `layout/` は全featureのコンポーネントをimportしてよい（レイアウト統合の責務）

### ストア設計ルール
- 原則として `gameStore` / `searchStore` / `uiStore` の3ストアを維持する。新ストア追加は `state_management.md` の更新とユーザー承認が必要
- 判断基準: セーブ対象のゲーム進行データ → `gameStore`、検索関連 → `searchStore`、セーブ非対象のUI一時状態 → `uiStore`
- 命名規約:
  - アクション: 動詞 + 名詞（camelCase）。例: `setPhase`, `addFactCard`, `eliminateHypothesis`
  - セレクタ: `select` + 名詞。例: `selectActiveHypotheses`, `selectSearchResults`
  - 型: `XxxState`（例: `GameState`）、フック: `useXxxStore`（例: `useGameStore`）
- ストア間の直接importは禁止。連携は `stores/subscriptions.ts` に集約すること

### pure function 設計ルール
- ゲームロジック（検索フィルタリング、仮説判定、照合判定、反論判定、フェーズ遷移判定）は必ず `src/renderer/logic/` にpure functionとして実装する
- pure functionに含めてはならないもの:
  - ストアの読み書き（`getState`/`setState`）
  - IPC呼び出し（`window.api.xxx`）
  - DOM操作
  - `Date.now()`, `Math.random()` の直接使用（引数として受け取ること）
- ストアのアクションから `logic/` のpure functionを呼び出すパターンを標準とする

### インターフェース先行設計
- 新モジュール実装時、まず型定義（interface/type）を確定してからロジックを実装する
- 型定義の配置:
  - プロセス間で共有する型 → `src/common/`
  - renderer内でのみ使う型 → 対象ディレクトリの `types.ts`（例: `src/renderer/logic/types.ts`）
- Issue実装時、型定義の変更を最初のコミットで行うことを推奨（並列作業する他Issueが型を早期参照可能にするため）

## テスト
- ゲームロジック（検索フィルタリング、推理判定）はpure functionとして実装し、単体テスト可能にすること
- E2Eテストは `e2e/` に配置する
- テスト管理要領の詳細は `docs/testing_guide.md` を参照
- テストのない実装PRはマージしない。Issue実装時にテストも同時に作成すること
- Issueの受け入れ条件を直接テストケースに変換すること（受け入れ条件 = テスト仕様）
- 実装完了前に必ず `pnpm test && pnpm lint` を実行し、全件パスを確認すること
- 既存テストが失敗した場合、原則としてテストではなく実装を修正すること（設計変更が理由の場合はユーザーに確認）
- バグ修正時は再現テストを先に書いてから修正すること

## ゲーム状態管理
- セーブデータの読み書きはメインプロセスでのみ行うこと
- ゲーム状態はRendererで管理し、セーブ時にIPC経由でメインプロセスへ永続化する
