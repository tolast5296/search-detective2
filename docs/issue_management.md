# GitHub Issue 管理要領

> **ステータス: 承認済み** — 実装フェーズにおけるGitHub Issueの運用規約。
> 設計ロードマップ（`design_roadmap.md`）全フェーズ完了を受け、タスク管理をGitHub Issuesに移行する。
> 作成日: 2026-04-12

## 1. 方針

### 1.1 本書の位置づけ

本プロジェクトは**バイブコーディング**（AIによるコード生成）を前提とする。従来の詳細設計書（クラス図・メソッド単位のシーケンス図・擬似コード集）は作成しない。

代わりに、各Issueの**受け入れ条件**が詳細設計の役割を担う。「プログラムをどう書くか」ではなく「何が正しい完成状態か」を定義することで、AIが正しく実装できるコンテキストを提供する。

### 1.2 Issue粒度の原則

- **1 Issue = 1 AIセッションで完結できる範囲**を目安とする
- 目安: 変更ファイル数 5〜15、新規コード 200〜500行程度
- 大きすぎる場合はサブIssueに分割する
- 小さすぎる場合（1ファイルの軽微な修正等）はまとめてよい

## 2. Issueテンプレート

### 2.1 タイトル規約

```
[スコープ] コンポーネント: 要約
```

例:
- `[MVP] SearchForm: 検索フォームコンポーネントの実装`
- `[MVP] Infra: Zustandストア基盤の構築`
- `[Extended] CrossReference: タイムライン対比モードの追加`

### 2.2 本文構造

```markdown
## 概要
<!-- このIssueで何を実現するか。1-3文で記述 -->

## 背景・動機
<!-- なぜこの変更が必要か。設計書の該当箇所へのリンク -->

## 設計参照
<!-- AIが実装前に読むべき設計書セクション。パス+セクション番号で指定 -->
- [ ] `docs/tech/state_management.md` §4.1
- [ ] `docs/ui/search_screens.md` §2-§4

## 受け入れ条件
<!-- 完了判定の基準。すべて満たしたらクローズ可能 -->
- [ ] 条件1
- [ ] 条件2
- [ ] `pnpm lint` がエラー0で通過する
- [ ] `pnpm test` が全件パスする

## 依存関係
<!-- このIssueの前提となるIssue、またはこのIssueに依存するIssue -->
- Blocked by: #xx
- Blocks: #yy

## 技術メモ（任意）
<!-- 実装上の注意点、既存コードの再利用候補など -->
```

## 3. 受け入れ条件の書き方

受け入れ条件はIssueの最重要セクションであり、従来の詳細設計書が担っていた「実装者が迷わないようにする」役割を果たす。

### 3.1 良い受け入れ条件の特徴

| 特徴 | 良い例 | 悪い例 |
|------|--------|--------|
| **検証可能** | 「検索ボタン押下で `searchStore.results` に結果が格納される」 | 「検索が動作する」 |
| **境界を明示** | 「検索結果は最大50件まで表示。51件目以降は切り捨て」 | 「検索結果を表示する」 |
| **異常系を含む** | 「検索結果0件の場合、空状態メッセージを表示する」 | （異常系の記載なし） |
| **設計書を参照** | 「`ipc_design.md` §4 の `search:query` チャンネル定義に従う」 | 「IPCで通信する」 |

### 3.2 カテゴリ別の受け入れ条件パターン

**UIコンポーネント系:**
- [ ] `design_system.md` のデザイントークン（色・余白・フォント）を使用している
- [ ] キーボード操作が `search_screens.md` §X のショートカット表に準拠する
- [ ] フェーズに応じた表示/非表示制御が `phase_transitions.md` §X に準拠する

**状態管理系:**
- [ ] `state_management.md` §X の型定義に準拠したストアスライスが実装されている
- [ ] 状態遷移が `state_management.md` §X の遷移図に一致する

**IPC系:**
- [ ] `ipc_design.md` §X のチャンネル定義（リクエスト型・レスポンス型）に準拠する
- [ ] preload に API が公開され、`contextIsolation: true` が維持されている

**データ系:**
- [ ] `records/epN_records.md` のフィールド定義に基づくJSONファイルが `src/renderer/data/` に配置されている

## 4. ラベル体系

### 4.1 スコープ（必須・排他）

| ラベル | 色 | 用途 |
|--------|----|------|
| `scope:mvp` | 🟢 緑 | MVP実装スコープ |
| `scope:extended` | 🟣 紫 | Extended実装スコープ |
| `scope:infra` | ⚪ グレー | スコープ横断の基盤作業 |

### 4.2 種別（必須・排他）

| ラベル | 用途 |
|--------|------|
| `type:feature` | 新機能の実装 |
| `type:bug` | バグ修正 |
| `type:chore` | ビルド・設定・リファクタリング |
| `type:docs` | ドキュメント更新 |
| `type:test` | テストの追加・修正 |

### 4.3 コンポーネント（必須・複数可）

| ラベル | 対応する設計書 |
|--------|---------------|
| `comp:search` | `ui/search_screens.md`, `search_database_spec.md` |
| `comp:novel` | `ui/novel_screens.md`, `episodes/*.md` |
| `comp:investigation-board` | `ui/investigation_board.md` |
| `comp:hypothesis` | `ui/hypothesis_panel.md` |
| `comp:cross-reference` | `ui/cross_reference_view.md` |
| `comp:rebuttal` | `ui/rebuttal_phase.md` |
| `comp:hint` | `game_design_spec.md` §3.5.7 |
| `comp:save-load` | `tech/save_load.md` |
| `comp:state` | `tech/state_management.md` |
| `comp:infra` | `tech/architecture.md`, `tech/build_deploy.md` |

### 4.4 状態（任意・排他）

| ラベル | 用途 |
|--------|------|
| `status:blocked` | 依存Issueの完了待ち |
| `status:in-progress` | AIセッションが実装中（並列セッション間の排他制御用） |
| `status:review` | PR作成済み・レビュー中（このラベルがある間は他セッションの着手禁止） |

> **排他制御の原則**: `status:in-progress` と `status:review` はいずれも「このIssueは作業中」を示す。どちらかが付いているIssueには他のセッションが着手してはならない。

## 5. マイルストーン構成

### 5.1 MVP マイルストーン

実装順序は依存関係に基づく。番号は推奨順序を示す。

| # | マイルストーン | 内容 | 主な依存 |
|---|---------------|------|---------|
| M0 | **基盤構築** | Electron骨格・Zustandストア・IPC基盤・ビルド設定 | — |
| M1 | **検索機能** | 検索フォーム・結果一覧・レコード詳細・検索データJSON | M0 |
| M2 | **ノベルパート** | テキスト表示・分岐・フェーズ制御 | M0 |
| M3 | **調査ボード** | ファクトカード配置・接続線・ワークスペース | M1 |
| M4 | **仮説パネル** | 仮説カード・消去法・ステータス管理 | M1, M3 |
| M5 | **照合ビュー（テキスト）** | 左右分割対比・ハイライト | M1 |
| M6 | **反論フェーズ** | 証拠突きつけ・判定ロジック・結果表示 | M3, M4, M5 |
| M7 | **ヒント（相棒モード）** | 相棒キャラの段階的ヒント表示 | M1, M2 |
| M8 | **セーブ/ロード** | セーブスロット・オートセーブ・データ永続化 | M0 |
| M9 | **統合・通しプレイ** | 全話通しプレイ・バグ修正・MVP再評価 | M1-M8 |

### 5.2 Extended マイルストーン

| # | マイルストーン | 内容 |
|---|---------------|------|
| E1 | 照合ビュー（ビジュアル対比） | 意匠画像の透過スライダー・丸囲みツール |
| E2 | 照合ビュー（タイムライン対比） | 時系列データの対比表示 |
| E3 | 探偵評価／調査レポート | 4軸評価・ランク・見逃し手がかり |
| E4 | 自由捜査／サブストーリー | ガイド外検索報酬・事件簿タイムライン |
| E5 | ヒント3モード選択 | 相棒・自力・ノーヒントの切替 |

## 6. 依存関係の管理

### 6.1 記法

Issue本文の「依存関係」セクションに以下の形式で記載する:

```markdown
## 依存関係
- Blocked by: #12, #15   ← このIssueの着手前に完了が必要
- Blocks: #20, #25       ← このIssueの完了を待っているIssue
```

### 6.2 運用ルール

- **着手前チェック**: `Blocked by` に挙げたIssueが全てクローズされていることを確認してから着手する
- **完了時チェック**: `Blocks` に挙げたIssueについて、そのIssueの `Blocked by` に挙げた**全Issue**がクローズ済みであれば `status:blocked` ラベルを外す。まだ未クローズのブロッカーが残っている場合はラベルを維持する
- **循環依存の禁止**: A→B→A のような循環が生じた場合、Issueを分割して解消する

## 7. ワークフロー

```
Open → In Progress → Review → Closed
  │                     ↑        ↑
  └── Blocked ──────────┘        │
        （依存解消後）            │
                                 │
      ※ 受け入れ条件を全て満たしたらClose
```

#### ラベル遷移ルール

各遷移時に **必ず** 以下のラベル操作を行うこと。ラベルのない空白期間を作らない。

| 遷移 | ラベル操作 | トリガー |
|------|-----------|---------|
| Open → In Progress | `status:in-progress` を付与 | AIセッションがIssueに着手 |
| In Progress → Review | `status:in-progress` を外し `status:review` を付与 | PR作成時（GitHub Actionsで自動化） |
| Review → In Progress | `status:review` を外し `status:in-progress` を付与 | レビュー差し戻しで再実装が必要な場合 |
| Review → Closed | `status:review` を外す（任意） | PRマージによるIssue自動クローズ |
| Open → Blocked | `status:blocked` を付与 | 依存Issueが未完了と判明 |
| Blocked → Open | `status:blocked` を外す | 依存Issueが全てクローズ |

> **重要**: `status:in-progress` を単に外してはならない。必ず `status:review` へ遷移させること。ラベルの空白期間があると他セッションが重複着手する原因になる。

### 7.0 PRとIssueの紐付けルール（自動クローズ）

本プロジェクトはSquash mergeを採用しているため、Issueの自動クローズに関して以下のGitHub仕様に従う。

| 記載場所 | `Closes #番号` の効果 |
|----------|----------------------|
| **PR本文（description）** | Squash merge時にIssueが自動クローズされる |
| コミットメッセージ | Squash merge時は機能しない |

**必須ルール:**
1. PR本文の「関連Issue」セクションに `Closes #<Issue番号>` を記載すること
2. `Fixes #番号` も同等に機能する（バグ修正時に使用可）
3. 複数Issueを閉じる場合は1行ずつ記載する（例: `Closes #42` / `Closes #43`）
4. CIの「Issue紐付けチェック」ジョブが自動検証する。未記載の場合はマージ不可
5. コミットメッセージではIssue参照に `refs #番号` を使用する（`closes` はコミットメッセージでは使わない）

**`refs` と `Closes` の使い分け:**
- コミットメッセージ: `refs #番号`（参照リンクのみ、自動クローズしない）
- PR本文: `Closes #番号`（Squash merge時に自動クローズ）

### 7.1 AIセッションでの作業手順

0. **着手前チェック（排他制御）**: 以下を **すべて** 確認し、1つでも該当したら着手しない
   - `status:in-progress` ラベルが付いていないこと（他セッションが実装中）
   - `status:review` ラベルが付いていないこと（PR作成済み・レビュー中）

   > **補足**: PR作成時に `issue-label-sync.yml` が `status:review` を自動付与するため、
   > オープンPRの有無やリモートブランチの存在は原則としてラベルで判定可能。
   > ラベルが付いていないのにPRやブランチが存在する場合は異常状態のため、
   > Issueにコメントで状況を記録してから着手する。
1. **ラベル付与**: `status:in-progress` を付与して作業を宣言する
2. **Issue確認**: 受け入れ条件と設計参照を読む
3. **設計書読み込み**: 「設計参照」に列挙されたファイル・セクションを読む
4. **実装**: 受け入れ条件を1つずつ満たすように実装する
5. **検証**: `pnpm lint` / `pnpm test` / 手動確認で受け入れ条件を検証する
6. **コミット・プッシュ**: ブランチ名は `feat/issue-{番号}-{slug}` 形式
7. **PR作成**:
   - PR本文の「関連Issue」セクションに **`Closes #<Issue番号>`** を必ず記載する（CIで自動チェックされる）
   - 受け入れ条件のチェックリストをPR本文にコピーし、各項目の達成状況を記載する
   - PR作成後、`status:in-progress` → `status:review` のラベル遷移を確認する（GitHub Actionsで自動化されるが、失敗時は手動で行う）

## 8. 進捗の可視化

### 8.1 進捗トラッカー

- **[implementation_progress.md](implementation_progress.md)** でマイルストーン別のIssue進捗を管理する
- サマリーテーブルで全体の完了率を確認し、詳細セクションでIssue単位の進捗を追跡する
- `design_roadmap.md` の進捗トラッカーと同じチェックリスト形式

### 8.2 進捗確認コマンド

```bash
bash scripts/get_implementation_progress.sh         # サマリー + 次の着手可能Issue
bash scripts/get_implementation_progress.sh --next   # 次の着手可能Issueのみ
```

### 8.3 定期確認

- マイルストーン単位で進捗を確認する
- MVP完成時（M9完了後）に `game_evaluation_guide.md` による再評価を実施する（[design_roadmap.md 実装スコープ方針](design_roadmap.md#実装スコープ方針mvpextended-2段階) 参照）

### 8.4 進捗トラッカー運用ルール

| タイミング | 更新内容 |
|-----------|---------|
| Issue close/reopen時 | **GitHub Actionsが自動同期**（`.github/workflows/sync-progress.yml`）。チェックボックス・サマリー・全体進捗をmainに直接コミット |
| マイルストーン全Issue完了時 | 自動同期で見出しの ✅ 追加・サマリーのステータス更新も反映される |
| 新規Issue作成時 | 該当マイルストーンのセクションにエントリを手動追加 |
| blocked解消時 | サマリーのステータスを手動更新（またはIssue close時の自動同期で反映） |
| 手動同期 | `bash scripts/sync_implementation_progress.sh` でGitHub APIと同期（更新漏れの検出・修正） |

> **自動同期の仕組み**
> - Issue close / reopen イベントで `sync-progress.yml` ワークフローが起動
> - `scripts/sync_implementation_progress.sh` を実行し、変更があればmainに自動コミット
> - コミッターは `github-actions[bot]`、メッセージに対象Issue番号を含む
>
> **手動同期スクリプトの使い方**
> - `bash scripts/sync_implementation_progress.sh` — GitHub APIからIssue状態を取得しチェックボックス・サマリーを自動更新（`GITHUB_TOKEN` 環境変数が必要）
> - `--dry-run` — 差分表示のみ（ファイル変更なし）
> - `--local` — API不使用、既存チェックボックスからサマリーのみ再計算

## 9. Issue自動生成

### 9.1 概要

設計書の内容に基づき、Claude Codeスキル（`.claude/skills/generate-issues.md`）を使用してIssueを一括生成する。手動作成と同じ品質のIssueを、設計書から自動的に導出する。

### 9.2 利用シーン

| シーン | 手順 |
|--------|------|
| 新マイルストーンのIssue一括作成 | 設計書を確定 → スキルで対象マイルストーンを指定 → Issue生成 |
| 設計書更新に伴うIssue追加 | 設計書を更新 → 差分に対応するIssueをスキルで生成 |
| Extendedスコープへの移行 | Extended設計書を確定 → スコープ `scope:extended` でIssue生成 |

### 9.3 生成フロー

```
設計書の確定・更新
  ↓
スキル起動（「Issueを生成して」等）
  ↓
対象スコープ・マイルストーン・設計参照元を確認
  ↓
設計書を分析し、Issue一覧を生成
  ↓
ユーザーに一覧表を提示して承認を得る（★必須）
  ↓
GitHub MCP経由でIssue作成 + ラベル付与
  ↓
implementation_progress.md を更新してコミット
```

### 9.4 品質基準

生成されたIssueは本書 §2（テンプレート）、§3（受け入れ条件の書き方）に準拠し、以下を満たすこと:

- タイトルが `[スコープ] コンポーネント: 要約` 形式（§2.1）
- 受け入れ条件が検証可能・境界明示・異常系含む（§3.1）
- ラベルが `scope:*` + `type:*` + `comp:*` の3種付与済み（§4）
- 依存関係が `Blocked by` / `Blocks` で明示されている（§6）
- 1 Issue = 1 AIセッションで完結できる粒度（§1.2）

## 変更履歴

| 日付 | 変更内容 |
|------|---------|
| 2026-04-13 | §7.1 着手前チェックを簡素化: PR・ブランチ確認をラベル判定に一元化（issue-label-sync.yml依存） |
| 2026-04-13 | §9 Issue自動生成セクションを新設 |
| 2026-04-13 | §8 を再構成: §8.1 進捗トラッカー（implementation_progress.md）、§8.2 GitHub Milestones、§8.3 定期確認、§8.4 運用ルールを新設。旧§8.1 GitHub Projectsは削除（Extendedスコープで検討） |
| 2026-04-12 | §4.4 排他制御の原則を追記。§7 ラベル遷移ルール表を新設。§7.1 ステップ0「着手前チェック」とステップ1「ラベル付与」を追加、PR作成時のラベル遷移確認を追加 |
| 2026-04-12 | §7.0 PRとIssueの紐付けルール（自動クローズ）を新設。§7.1 ステップ6にCloses #番号の必須記載を追加 |
| 2026-04-12 | §6.2 完了時チェックを修正: 複数ブロッカーがある場合、全ブロッカーがクローズ済みの場合のみ `status:blocked` を外す旨を明記 |
| 2026-04-12 | §4.4 に `status:in-progress` ラベルを追加（並列セッション間の排他制御用） |
| 2026-04-12 | 初版作成 |
