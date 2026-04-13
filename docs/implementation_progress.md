# 実装フェーズ 進捗トラッカー

> **ステータス: 運用中**
> [issue_management.md §5](issue_management.md#5-マイルストーン構成) のマイルストーン構成に基づく実装進捗を管理する。
> 設計フェーズの進捗は [design_roadmap.md](design_roadmap.md) を参照。

## サマリー

| # | マイルストーン | 進捗 | ステータス |
|---|---------------|------|-----------|
| M0 | 基盤構築 | 5/5 | ✅ 完了 |
| M1 | 検索機能 | 5/5 | ✅ 完了 |
| M2 | ノベルパート | 3/3 | ✅ 完了 |
| M3 | 調査ボード | 1/1 | ✅ 完了 |
| M4 | 仮説パネル | 0/2 | 🔵 着手可 |
| M5 | 照合ビュー（テキスト） | 1/2 | 🔵 着手可 |
| M6 | 反論フェーズ | 0/2 | ⏳ blocked（M4, M5） |
| M7 | ヒント（相棒モード） | 1/1 | ✅ 完了 |
| M8 | セーブ/ロード | 0/1 | 🟡 review |
| M9 | 統合・通しプレイ | 0/7 | ⏳ blocked（M1-M8） |

**MVP全体: 16/29 完了（55%）**

### 次に着手可能なIssue

- **M4** #119 HypothesisLogic（blocked by: #112 ✅）
- **M5** #122 CrossRefUI（blocked by: #121 ✅）
- **M8** #108 SaveLoadUI（review中）
- **M9前提** #133 OfuAnimation, #134 TitleMenu, #135 EndingView, #136 SettingsPanel, #137 ErrorBoundary（依存なし）

---

## M0: 基盤構築 ✅

- [x] #87 Types: 共有型定義の実装
- [x] #88 Stores: Zustandストア基盤の構築
- [x] #89 IPC: Preload API拡張 + Mainハンドラ実装
- [x] #90 Logic: ストア間連携 + Pure functions
- [x] #91 Renderer: アプリケーション骨格の構築

## M1: 検索機能 ✅

- [x] #99 SearchData: 第1話検索データJSON + BaseRecord型のrole拡張
- [x] #100 SearchLogic: 検索フィルタリング pure functions の実装
- [x] #101 SearchStore: 検索実行・レコード選択・履歴管理アクションの実装
- [x] #102 SearchUI: 検索フォーム + 検索結果一覧コンポーネントの実装
- [x] #103 SearchPane: レコード詳細 + 検索画面統合コンテナの実装

## M2: ノベルパート ✅

- [x] #107 NovelTypes: ノベルパート型定義・gameStore NovelState拡張
- [x] #109 NovelScript: 第1話ノベルスクリプトJSON実装
- [x] #111 NovelUI: ノベルパートUIコンポーネント実装

## M3: 調査ボード ✅

- [x] #112 BoardCore: 調査ボード pure functions・コアUI実装

## M4: 仮説パネル

- [ ] #119 HypothesisLogic: 仮説消去判定 pure functions・gameStore拡張
- [ ] #120 HypothesisUI: 仮説パネルUIコンポーネント実装

## M5: 照合ビュー（テキスト）

- [x] #121 CrossRefLogic: テキスト照合判定 pure functions・gameStore拡張
- [ ] #122 CrossRefUI: 照合ビュー（テキスト対比）UIコンポーネント実装

## M6: 反論フェーズ

- [ ] #123 RebuttalLogic: 反論フェーズ判定 pure functions・gameStore拡張
- [ ] #124 RebuttalUI: 反論フェーズUIコンポーネント実装

## M7: ヒント（相棒モード） ✅

- [x] #125 HintSystem: ヒント制御ロジック・相棒モードUI実装

## M8: セーブ/ロード

- [ ] #108 SaveLoadUI: セーブ/ロード画面UI・オートセーブ実装 `review`

## M9: 統合・通しプレイ

- [ ] #126 EpisodeGameData: 第1話ゲームメカニクスデータJSON実装
- [ ] #128 Integration: 第1話通しプレイ統合・フェーズ遷移接続
- [ ] #133 OfuAnimation: おっふ演出コンポーネント実装
- [ ] #134 TitleMenu: タイトル画面・エピソード選択UI実装
- [ ] #135 EndingView: エンディング画面・エピソード完了演出実装
- [ ] #136 SettingsPanel: 設定画面UIコンポーネント実装
- [ ] #137 ErrorBoundary: React エラー境界・グローバルエラーハンドリング実装

## Infra（マイルストーン横断）

- [x] #117 Issue排他制御: PR作成時のラベル空白期間による重複着手を防止
- [x] #127 PeekingEffects: 覗き込み演出・色調制御コンポーネント実装
- [ ] #144 実装フェーズ進捗トラッカー新設・CIのdocs/chore PRスキップ対応

---

## 運用ルール

- Issue close時: チェックボックスを `[x]` に更新し、サマリーの進捗数とステータスを更新する
- マイルストーン全Issue完了時: 見出しに ✅ を追加する
- 新規Issue作成時: 該当マイルストーンのセクションにエントリを追加する
- blocked解消時: サマリーのステータスを「着手可」に更新する

## 変更履歴

| 日付 | 変更内容 |
|------|---------|
| 2026-04-13 | 初版作成。全31 Issueの進捗を反映（M0-M3, M7完了、MVP全体55%） |
