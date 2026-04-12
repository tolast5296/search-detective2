# 技術設計書

> **ステータス: ハブ文書（§3 IPC設計 記入済み / §4.0-4.3 状態管理 記入済み / §6 セーブ/ロード 記入済み）** — 詳細仕様は [docs/tech/](tech/) 配下のサブ文書に分割管理する。
> **記入優先順序** は [game_evaluation_results_202604110741.md §8.3 課題1](evaluation/game_evaluation_results_202604110741.md) の改善提案に従い、(a) ゲーム進行状態スキーマ (b) セーブファイルJSONスキーマ＋スロット方針 (c) IPCチャンネル一覧 (d) React状態管理方式 の4項目を [design_roadmap.md フェーズ 4](design_roadmap.md#フェーズ-4-技術設計書) の 4-min-early / 4-min-core 段階で優先記入する。
> 関連仕様: [game_design_spec.md セクション3.1](game_design_spec.md#31-コアメカニクスj-platpat風検索)（コアメカニクス）、[3.2](game_design_spec.md#32-検索フィールド構成)（検索フィールド構成）、[3.3](game_design_spec.md#33-ゲームフロー3フェーズ構成)（ゲームフロー）

## 文書構造

[ui_spec.md](ui_spec.md) と同様の **ハブ+サブ文書** 構成を採用する。ハブにはセクション概要と各サブ文書への導線のみを保持し、詳細はサブ文書に記載する。

### 分割方針

- **1ファイル500行を上限目安**（[CLAUDE.md「設計書サイズ管理ルール」](../CLAUDE.md) 準拠）
- ハブ（technical_design.md）にはセクション見出し・概要・サブ文書リンクのみを保持し、詳細はハブに書かない
- 各サブ文書は **1つの技術領域** に対応する。記入ガイド付きのスタブはタスク着手時にサブ文書へ移行する
- サブ文書を新設・改名した場合は本表と [CLAUDE.md](../CLAUDE.md) のドキュメントマップを必ず同時更新する

### サブ文書一覧

| サブ文書 | 対象セクション | 内容 | 対応タスク | ステータス |
|---------|--------------|------|-----------|----------|
| [tech/state_management.md](tech/state_management.md) | §4 | 状態管理方式選定・ストア分割方針・連携パターン・状態スキーマ | 4-3a ✓, 4-3b ✓ | §4.0-4.3 記入済み |
| tech/architecture.md | §1-2 | アーキテクチャ概要・プロセス構成（3層構造図） | 4-1 | 未着手 |
| [tech/ipc_design.md](tech/ipc_design.md) | §3 | IPCチャンネル一覧・preload API インターフェース | 4-2 ✓ | 記入済み |
| tech/data_flow.md | §5 | データフローシーケンス図 | 4-4 | 未着手 |
| [tech/save_load.md](tech/save_load.md) | §6 | セーブ/ロード設計・JSONスキーマ・スロット方針 | 4-5 ✓ | 記入済み |
| tech/build_deploy.md | §7 | electron-vite設定・Steam向けパッケージング | 4-6 | 未着手 |

> **「未着手」のサブ文書** はまだファイルが存在しない。該当タスク着手時にサブ文書を作成し、ハブの記入ガイドをサブ文書へ移動すること。


## 1. アーキテクチャ概要

→ 詳細: tech/architecture.md（Task 4-1 で作成）

<!--
記入ガイド:
- Electron + React + TypeScript（ESM）の全体構成図を記載
- メインプロセス / レンダラー / preload の3層構造を図示
- 参照: CLAUDE.md「プロジェクト構造」セクション
-->

## 2. プロセス構成

→ 詳細: tech/architecture.md（Task 4-1 で作成。§1と同一サブ文書）

<!--
記入ガイド:
- 2.1 メインプロセス（src/main/）: Node.js API利用、ファイルI/O、セーブデータ管理
- 2.2 レンダラープロセス（src/renderer/）: Reactアプリ、UI描画、ゲームロジック
- 2.3 preloadスクリプト（src/preload/）: IPC橋渡しのみ。contextIsolation: true前提
- 2.4 共有型定義（src/common/）: プロセス間共有のinterface、enum等
- 参照: CLAUDE.md「Electronセキュリティ」「プロジェクト構造」
-->

## 3. IPC設計

→ 詳細: **[tech/ipc_design.md](tech/ipc_design.md)**

全 IPC チャンネル（save:write / save:read / save:list / save:delete / episode:load / episode:progress / app:get-version / app:quit）と main→renderer イベント（event:save-loaded）を定義。Preload API インターフェース（`window.api`）の型定義、エラーハンドリング（`IPCResult<T>` ラッパー）、チャンネル名定数（`IPC_CHANNELS`）を含む。検索フィルタリングは renderer 側 pure function で処理し、IPC チャンネルは設けない設計判断を採用。

## 4. 状態管理

→ 詳細: **[tech/state_management.md](tech/state_management.md)**

React 状態管理方式として **Zustand v5.x** を採用。3ストア構成（gameStore / searchStore / uiStore）で状態を分割管理する。方式選定の比較表・選定理由・使用パターンはサブ文書を参照。

- §4.0 方式選定（Task 4-3a）: **記入済み**
- §4.1 ゲーム進行状態（Task 4-3b）: **記入済み**
- §4.2 検索状態（Task 4-3b）: **記入済み**
- §4.3 UI状態（Task 4-3b）: **記入済み**

## 5. データフロー

→ 詳細: tech/data_flow.md（Task 4-4 で作成）

<!--
記入ガイド:
- ゲーム開始→検索→推理→セーブの一連のデータフローをシーケンス図で記載
- 参照: game_design_spec.md セクション3.1（コアメカニクス）— 検索→発見→推理の流れ
-->

## 6. セーブ/ロード設計

→ 詳細: **[tech/save_load.md](tech/save_load.md)**

セーブデータの JSON スキーマ（SaveData 型）、スロット方針（オートセーブ 1 + 手動 3 = 計 4 スロット）、バージョニング・マイグレーション方針、IPC チャンネル定義を記載。[state_management.md §4.0.5](tech/state_management.md#405-セーブロード連携パターン) のセーブ/ロードフローを具体化。

## 7. ビルド・デプロイ

→ 詳細: tech/build_deploy.md（Task 4-6 で作成）

<!--
記入ガイド:
- electron-viteの設定方針、環境別（dev/prod）の違い
- Steam向けビルド・パッケージング手順
- 参照: CLAUDE.md「開発コマンド」「技術スタック」
-->

---

## 変更履歴

| 日付 | 変更内容 |
|------|---------|
| 2026-04-12 | §4 状態管理スキーマ詳細を state_management.md §4.1-4.3 に記入（Task 4-3b）。§6 セーブ/ロード設計を save_load.md に新規作成（Task 4-5）。ハブのサブ文書一覧・§4・§6 のステータスを更新 |
| 2026-04-12 | §3 IPC設計を追加（Task 4-2）。[tech/ipc_design.md](tech/ipc_design.md) に全IPCチャンネル定義・Preload APIインターフェース・型定義を記載 |
| 2026-04-12 | §4.0 方式選定を追加（Task 4-3a）。React 状態管理方式として Zustand を採用 |
| 2026-04-12 | ハブ+サブ文書構造に移行。§4 を [tech/state_management.md](tech/state_management.md) に分離。記入ガイドはハブに保持し、タスク着手時にサブ文書へ移動する方針 |
