# 検索探偵パテ太郎

## 主要ドキュメント
- docs/game_design_spec.md — ゲーム設計仕様書
- docs/foreshadowing_management.md — 伏線管理表
- .claude/skills/ — タスク別ガイド（エピソード設計、仕様書レビュー、Electron機能追加等）

## 言語
- ドキュメント、コミットメッセージ、PR、レビューコメントはすべて日本語で記述すること

## ドキュメント編集ルール
- セクション構成・番号付けを変更しないこと
- 設計判断やステータスの変更は game_design_spec.md セクション7「未決定事項」に反映すること
- セクション7でステータスが「確定」の項目を変更する場合、必ずユーザーに確認すること
- エピソード内容を変更する際は、foreshadowing_management.md への影響を確認すること
- ドキュメント間の相互参照（セクション番号・ファイル参照）の整合性を維持すること

## 用語
- プロジェクト固有用語（おっふ、法域、TSUKUMO、九十九堂等）は既存ドキュメントの用法に従うこと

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

## テスト
- ゲームロジック（検索フィルタリング、推理判定）はpure functionとして実装し、単体テスト可能にすること
- E2Eテストは `e2e/` に配置する

## ゲーム状態管理
- セーブデータの読み書きはメインプロセスでのみ行うこと
- ゲーム状態はRendererで管理し、セーブ時にIPC経由でメインプロセスへ永続化する
