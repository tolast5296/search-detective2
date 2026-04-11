# 技術設計書

> **ステータス: テンプレート（未記入）** — 実装開始前に詳細を記入する。現時点ではセクション構成のみ定義。
> **文書構造方針:** 単一ファイル運用。記入完了後に CLAUDE.md「設計書サイズ管理ルール」の500行上限に到達した場合、[ui_spec.md](ui_spec.md) 同様のハブ+サブ文書化（`docs/tech/` 配下への分割）へ移行する条件付き方針。
> **記入優先順序** は [game_evaluation_results_202604110741.md §8.3 課題1](evaluation/game_evaluation_results_202604110741.md) の改善提案に従い、(a) ゲーム進行状態スキーマ (b) セーブファイルJSONスキーマ＋スロット方針 (c) IPCチャンネル一覧 (d) React状態管理方式 の4項目を [design_roadmap.md フェーズ 4](design_roadmap.md#フェーズ-4-技術設計書) の 4-min-early / 4-min-core 段階で優先記入する。
> 関連仕様: [game_design_spec.md セクション3.1](game_design_spec.md#31-コアメカニクスj-platpat風検索)（コアメカニクス）、[3.2](game_design_spec.md#32-検索フィールド構成)（検索フィールド構成）、[3.3](game_design_spec.md#33-ゲームフロー3フェーズ構成)（ゲームフロー）

## 1. アーキテクチャ概要

<!--
記入ガイド:
- Electron + React + TypeScript（ESM）の全体構成図を記載
- メインプロセス / レンダラー / preload の3層構造を図示
- 参照: CLAUDE.md「プロジェクト構造」セクション
- 形式: Mermaidダイアグラムまたはテキストベースの構成図

記入例:
  メインプロセス (src/main/)
    ├── IPC Handler
    └── セーブデータ管理
  レンダラー (src/renderer/)
    ├── React App
    └── ゲーム状態管理
  preload (src/preload/)
    └── IPC ブリッジ
-->

## 2. プロセス構成

<!--
記入ガイド:
- 各プロセスの責務を具体的に記載。サブセクション2.1〜2.4に詳細を分けて記入
- 2.1: Node.js API利用、ファイルI/O、セーブデータ管理
- 2.2: Reactアプリ、UI描画、ゲームロジック（pure function）
- 2.3: IPC橋渡しのみ。contextIsolation: true / nodeIntegration: false を前提に設計
- 2.4: プロセス間で共有する型定義（interface、enum等）
- 参照: CLAUDE.md「Electronセキュリティ」「プロジェクト構造」
-->

### 2.1 メインプロセス（src/main/）

### 2.2 レンダラープロセス（src/renderer/）

### 2.3 preloadスクリプト（src/preload/）

### 2.4 共有型定義（src/common/）

## 3. IPC設計

<!--
記入ガイド:
- IPCチャンネル名の一覧表（チャンネル名 / 方向 / リクエスト型 / レスポンス型）
- preloadに定義するAPI一覧
- 参照: CLAUDE.md「Electronセキュリティ」— 新しいIPC通信はpreloadにチャンネル定義を追加

記入例:
  | チャンネル名       | 方向          | リクエスト型    | レスポンス型     |
  |-------------------|--------------|---------------|----------------|
  | save:write        | renderer→main | SaveData      | { success }    |
  | save:read         | renderer→main | { slotId }    | SaveData       |
-->

## 4. 状態管理

<!--
記入ガイド:
- React側の状態管理方式（Context / useReducer / 外部ライブラリ等）を記載
- サブセクション4.1〜4.3に分けて、ゲーム進行・検索・UIの各状態を定義
- 参照: game_design_spec.md セクション3.3（フェーズ構成）— フェーズ遷移に伴う状態変化
- 参照: CLAUDE.md「ゲーム状態管理」— セーブデータはメインプロセスで管理
-->

### 4.1 ゲーム進行状態

### 4.2 検索状態

### 4.3 UI状態

## 5. データフロー

<!--
記入ガイド:
- ゲーム開始→検索→推理→セーブの一連のデータフローをシーケンス図で記載
- 参照: game_design_spec.md セクション3.1（コアメカニクス）— 検索→発見→推理の流れ
-->

## 6. セーブ/ロード設計

<!--
記入ガイド:
- セーブファイルの形式（JSON等）、スキーマ定義、バージョニング方針
- セーブスロット数、オートセーブの有無
- スキーマ変更時のマイグレーション方針
- 参照: CLAUDE.md「ゲーム状態管理」— 読み書きはメインプロセスのみ
-->

## 7. ビルド・デプロイ

<!--
記入ガイド:
- electron-viteの設定方針、環境別（dev/prod）の違い
- Steam向けビルド・パッケージング手順
- 参照: CLAUDE.md「開発コマンド」「技術スタック」
-->
