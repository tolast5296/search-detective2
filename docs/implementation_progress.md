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
| M4 | 仮説パネル | 2/2 | ✅ 完了 |
| M5 | 照合ビュー（テキスト） | 2/2 | ✅ 完了 |
| M6 | 反論フェーズ | 2/2 | ✅ 完了 |
| M7 | ヒント（相棒モード） | 1/1 | ✅ 完了 |
| M8 | セーブ/ロード | 1/1 | ✅ 完了 |
| M9 | 統合・通しプレイ | 7/7 | ✅ 完了 |

**MVP全体: 29/29 完了（100%）**

### 次に着手可能なIssue

> `bash scripts/get_implementation_progress.sh --next` で動的に算出される。
> マイルストーン詳細セクションの `- [ ]` エントリのうち、
> `in-progress` / `review` / `blocked` マーカーが付いていないものが候補となる。
> GitHub上で `Blocked by` の依存Issueが全てクローズ済みであることの確認は、
> 着手時にAIセッションが行う。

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

## M4: 仮説パネル ✅

- [x] #119 HypothesisLogic: 仮説消去判定 pure functions・gameStore拡張
- [x] #120 HypothesisUI: 仮説パネルUIコンポーネント実装

## M5: 照合ビュー（テキスト） ✅

- [x] #121 CrossRefLogic: テキスト照合判定 pure functions・gameStore拡張
- [x] #122 CrossRefUI: 照合ビュー（テキスト対比）UIコンポーネント実装

## M6: 反論フェーズ ✅

- [x] #123 RebuttalLogic: 反論フェーズ判定 pure functions・gameStore拡張
- [x] #124 RebuttalUI: 反論フェーズUIコンポーネント実装

## M7: ヒント（相棒モード） ✅

- [x] #125 HintSystem: ヒント制御ロジック・相棒モードUI実装

## M8: セーブ/ロード ✅

- [x] #108 SaveLoadUI: セーブ/ロード画面UI・オートセーブ実装

## M9: 統合・通しプレイ ✅

- [x] #126 EpisodeGameData: 第1話ゲームメカニクスデータJSON実装
- [x] #128 Integration: 第1話通しプレイ統合・フェーズ遷移接続
- [x] #133 OfuAnimation: おっふ演出コンポーネント実装
- [x] #134 TitleMenu: タイトル画面・エピソード選択UI実装
- [x] #135 EndingView: エンディング画面・エピソード完了演出実装
- [x] #136 SettingsPanel: 設定画面UIコンポーネント実装
- [x] #137 ErrorBoundary: React エラー境界・グローバルエラーハンドリング実装

## Infra（マイルストーン横断）

- [x] #117 Issue排他制御: PR作成時のラベル空白期間による重複着手を防止
- [x] #127 PeekingEffects: 覗き込み演出・色調制御コンポーネント実装
- [x] #144 実装フェーズ進捗トラッカー新設・CIのdocs/chore PRスキップ対応
- [x] #146 CI: GitHub Actions CIパイプライン構築
- [x] #147 DesignTokens: CSSカスタムプロパティ・グローバルスタイル基盤実装
- [x] #148 Toast: トースト通知UIコンポーネント実装
- [x] #149 KeyboardNav: ゲーム全体キーボードナビゲーション統合
- [x] #150 E2ESetup: Playwright E2Eテスト基盤・第1話スモークテスト
- [x] #151 AudioStub: 音声再生基盤・SEトリガーシステム実装
- [x] #160 PhaseTransitionEffects: フェーズ遷移演出マネージャー実装
- [x] #161 PlaytimeTracker: プレイ時間計測ロジック実装
- [x] #162 AppPackaging: Electron パッケージング・配布ビルド設定
- [x] #164 EpisodeUnlock: エピソード解放・クリア進捗永続化
- [x] #165 ZoomScaling: 解像度対応・DPIスケーリング実装
- [x] #167 CrossEpisodeRecords: 横断レコード・ノイズデータJSON実装

## Extended（マイルストーン E1-E5）

- [x] #152 VisualComparison: 意匠ビジュアル対比モード実装（E1）
- [x] #153 TimelineComparison: タイムライン対比モード実装（E2）
- [x] #154 InvestigationReport: 探偵評価・調査レポート画面実装（E3）
- [x] #168 FreeInvestigation: 自由捜査モード・サブストーリー報酬実装（E4）
- [x] #155 HintModeSelector: ヒント3モード選択UI実装（E5）
- [x] #169 Ep2Data: 第2話「二番煎じの味」ゲームデータJSON実装
- [ ] #170 Ep3Data: 第3話「聞きたかった答え」ゲームデータJSON実装
- [ ] #171 Ep4Data: 第4話「もうひとつの顔」ゲームデータJSON実装
- [ ] Ep5Data: 第5話「AIエージェント編」ゲームデータJSON実装

---

## 運用ルール

- Issue close時: チェックボックスを `[x]` に更新し、サマリーの進捗数とステータスを更新する
- マイルストーン全Issue完了時: 見出しに ✅ を追加する
- 新規Issue作成時: 該当マイルストーンのセクションにエントリを追加する
- blocked解消時: サマリーのステータスを「着手可」に更新する

## 変更履歴

| 日付 | 変更内容 |
|------|----------|
| 2026-04-14 | 実態同期: #153 TimelineComparison / #168 FreeInvestigation / #155 HintModeSelector / #169 Ep2Data を完了扱いに更新（実装コードが存在しテスト通過済み）。Ep3Data/Ep4Data/Ep5Data を残タスクとして登録（Ep5Dataは新規追加） |
| 2026-04-14 | GitHub Issue同期: #165 ZoomScaling, #152 VisualComparison, #154 InvestigationReport のクローズを反映。#153 TimelineComparison を in-progress に更新 |
| 2026-04-14 | #162 AppPackaging closed を反映。自動同期ワークフローをPR方式に修正（ブランチ保護対応） |
| 2026-04-14 | 一括同期: 9件の更新漏れを反映（#108,#128,#133,#147,#149,#150,#151,#160,#167）。M8/M9完了、**MVP全体100%**。GitHub Actions自動同期ワークフロー追加 |
| 2026-04-13 | sync_implementation_progress.sh による一括同期: 9件の更新漏れを反映（#124,#126,#134,#135,#136,#146,#148,#161,#164）。M6完了、MVP全体89%
| 2026-04-13 | 「次に着手可能なIssue」セクションを動的算出方式に変更（スクリプトが未完了エントリから自動計算） |
| 2026-04-13 | M4, M5完了・M6/M9一部完了を反映（MVP全体72%）。Infra/Extended新規Issue 10件追加（#160-#171） |
| 2026-04-13 | 初版作成。全31 Issueの進捗を反映（M0-M3, M7完了、MVP全体55%） |
