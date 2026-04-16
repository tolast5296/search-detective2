# 検索探偵パテ太郎

## 主要ドキュメント

- ドキュメントマップ: [docs/document_map.md](docs/document_map.md)
- タスク別ガイド: `.claude/skills/`

### 設計書サイズ管理ルール
- 1ファイル500行を上限目安。超えたら分割を検討
- エピソード詳細は必ず episodes/ 配下の個別ファイルに記載（game_design_spec.md には入れない）
- 同じ情報を複数ファイルに書かない。ポインタ（リンク）で参照する
- 未決定事項のステータス管理は game_design_spec.md セクション7 に一元化

### セッション開始時
- `bash scripts/sync_implementation_progress.sh --local` — 進捗トラッカーを最新化（`GITHUB_TOKEN` がある場合は `--local` なしでAPI同期も可）
- `bash scripts/get_implementation_progress.sh` — 実装フェーズの進捗と次の作業を確認
- `bash scripts/check_all.sh --quick` — 設計書の整合性を確認

### ロードマップ・Issue運用
- 設計書の進捗管理: [docs/design_roadmap.md](docs/design_roadmap.md)
- 実装フェーズの進捗管理: [docs/implementation_progress.md](docs/implementation_progress.md)（運用ルールは [docs/issue_management.md](docs/issue_management.md) §8.4 参照）
- GitHub Issue運用: [docs/issue_management.md](docs/issue_management.md)
- フィーチャーリクエストプロセス: [docs/issue_management.md](docs/issue_management.md) §10

## 言語・用語
- ドキュメント、コミットメッセージ、PR、レビューコメントはすべて日本語で記述すること
- プロジェクト固有用語（おっふ、法域、TSUKUMO、九十九屋等）は `docs/glossary.md` の定義と表記ルールに従うこと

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
- **PR本文に `Closes #番号` を必ず記載すること**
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
- **MCPツールでのPR作成時の注意（改行問題）**:
  - `mcp__github__create_pull_request` の `body` パラメータでは、`\n` はリテラル文字列としてそのまま表示され、改行として解釈されない場合がある
  - PR本文は必ず**実際の改行（JSONの改行）**を使って記述すること（`\n` エスケープシーケンスに頼らない）
  - PR作成後に、PR本文の `Closes #番号` が正しくIssueへのリンクとして表示されていることを確認すること（リンクにならない場合はPR本文を `mcp__github__update_pull_request` で修正する）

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
- docs/ 直下に新規 .md を追加した場合、必ず [docs/document_map.md](docs/document_map.md) に追記すること
- `game_design_spec.md` / `foreshadowing_management.md` / `search_database_spec.md` / `evaluation_guide.md` / `brand_concept.md` / `CLAUDE.md` を更新した場合、`docs/仕様書.md` の導線更新要否を同時に確認すること

## 作業効率化
- 大量のテキストをコンテキストに読み込まないこと。ファイルの抽出・結合・置換は `sed`, `cat`, `cp` 等のシェルコマンドで直接ファイルに書き出し、結果を標準出力に流さない
- 大量のテキストを Write ツールで書き出さないこと。ハングアップの原因になる。Bash の heredoc（`cat <<'EOF' > file`）でセクションごとに分割して書き出すこと
- Read ツールは構造の把握や少量の確認に使い、大量のテキスト操作には使わない
- ドキュメント横断の情報収集には `scripts/` 配下の抽出スクリプトを使い、ファイル全体の読み込みを避けること

### git push 失敗時の MCP フォールバック
- `git push` が 503 等で失敗した場合、MCP `push_files` / `create_or_update_file` を代替経路とする
- **MCP インライン安全上限: 推定 3,500 トークン（日本語 ~80行 / ~5KB）**。超過するとストリームアイドルタイムアウトが発生する
- 上限を超えるファイルの対処優先順:
  1. `git push` のリトライ（指数バックオフ 2s→4s→8s→16s、計4回）
  2. PR を作成し `update_pull_request_branch` で main をマージ（対象ファイルが main に存在する場合）
  3. 上限以下の複数ファイルに恒久分割（文書構造として妥当な場合のみ）
  4. 次セッションへの引き継ぎ（未push コミットを引き継ぎプロンプトに明記）
- MCP push 後は必ず `git fetch origin <branch> && git reset --hard origin/<branch>` でローカルを同期すること

## 技術スタック・開発コマンド
- Electron + React + TypeScript（ESM）
- パッケージマネージャ: pnpm / ビルド: electron-vite
- `pnpm dev` — 開発サーバー起動
- `pnpm build` — プロダクションビルド
- `pnpm test` — テスト実行
- `pnpm lint` — リント実行
- `pnpm package` — 現プラットフォーム向け配布パッケージ生成
- `pnpm package:all` — 全プラットフォーム向けパッケージ生成（CI用）

## プロジェクト構造・Electronセキュリティ
- `src/main/` — メインプロセス（Node.js API、ファイルI/O、セーブデータ管理）
- `src/renderer/` — Reactアプリケーション（UI、ゲームロジック）
- `src/preload/` — preloadスクリプト（IPC橋渡しのみ）
- `src/common/` — プロセス間共有の型定義
- `contextIsolation: true` / `nodeIntegration: false` を常に維持すること
- rendererからNode.js APIに直接アクセスしないこと（必ずpreload経由のIPC通信を使う）
- 新しいIPC通信を追加する場合、preloadにチャンネル定義を追加すること

## コードスタイル
- コンポーネントは関数コンポーネント + hooksで書くこと（classコンポーネント禁止）
- パスエイリアス: `@main/`, `@renderer/`, `@preload/`, `@common/` を使用すること
- ゲーム内テキスト（台詞、UI文言）はハードコードせず、`src/renderer/data/` 配下のJSONから読み込むこと

## コード構成ルール

> 詳細は [docs/tech/architecture.md](docs/tech/architecture.md) §6「コード構成規約」を参照

- **ファイル粒度**: コード200行 / テスト300行上限。1ファイル1コンポーネント原則
- **依存方向**: パスエイリアス必須。`logic/` は pure function のみ（ストア・IPC・DOM禁止）。feature間の直接import禁止
- **ストア設計**: `gameStore` / `searchStore` / `uiStore` の3ストア体制。ストア間の直接import禁止、連携は `stores/subscriptions.ts` に集約
- **インターフェース先行**: 型定義を先に確定してから実装。共有型は `src/common/`、renderer内型は `types.ts`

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
