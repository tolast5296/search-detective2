# ドキュメントマップ

> プロジェクト内の全ドキュメント・スクリプトの構造と役割を示すマップ。
> 最終更新: 2026-04-13

---

## 1. ハブ文書（設計の起点）

| ファイル | 役割 |
|---------|------|
| [game_design_spec.md](game_design_spec.md) | ゲーム設計仕様書（正本ハブ）[確定] |
| [technical_design.md](technical_design.md) | 技術設計書（ハブ、全セクション記入済み） |
| [search_database_spec.md](search_database_spec.md) | 検索データベース設計書 [確定] |
| [ui_spec.md](ui_spec.md) | UI詳細仕様書（ハブ、§1 画面一覧記入済み） |
| [brand_concept.md](brand_concept.md) | ブランドコンセプト（ビジュアル × マーケティング統合）[Phase 3 Task 3-0 確定] |

## 2. エピソード設計

```
docs/episodes/
├── episode1.md    — 第1話「看板娘の名前」詳細設計
├── episode2.md    — 第2話「二番煎じの味」（特許基礎）詳細設計
├── episode3.md    — 第3話「聞きたかった答え」（特許応用）詳細設計
├── episode4.md    — 第4話「もうひとつの顔」（意匠）詳細設計
└── episode5.md    — 第5話（クライマックス）詳細設計
```

## 3. 物語・品質管理

| ファイル | 役割 |
|---------|------|
| [foreshadowing_management.md](foreshadowing_management.md) | 伏線管理表 [確定] |
| [glossary.md](glossary.md) | 用語集（正式用語・表記揺れ対応表） |
| [dependency_map.md](dependency_map.md) | 文書間依存関係マップ |

## 4. 評価・レビュー

```
docs/evaluation/
├── evaluation_guide.md                    — 【話単位】エピソード評価手順書（v4.1）
├── evaluation_checklist_template.md       — チェックリストテンプレート
├── evaluation_results.md                  — 【話単位】評価結果テンプレート
├── evaluation_results_202604071300.md     — 全エピソード評価結果（2026-04-07実施）
├── evaluation_results_202604091155.md     — 全エピソード評価結果（2026-04-09実施）
├── game_evaluation_guide.md               — 【作品全体】ゲーム評価手順書（180点満点）
├── game_evaluation_template.md            — 【作品全体】ゲーム評価報告書テンプレート
├── game_evaluation_results_202604110741.md — 【作品全体】ゲーム評価結果（158/180・判定A）
├── game_evaluation_results_202604120930.md — 【作品全体】ゲーム評価結果（172/180・判定S）
├── document_management_evaluation.md      — 文書管理評価（第1回）
├── document_management_evaluation_v2.md   — 文書管理評価（第2回、4.5/5.0）
├── claude_md_evaluation.md                — CLAUDE.md肥大化評価レポート
├── implementation_readiness_evaluation.md — 実装移行準備評価（第1回・判定B）
├── implementation_readiness_evaluation_v2.md — 実装移行準備評価（第2回・判定A）
└── comprehensive_document_system_remediation_plan.md — 文書体系是正計画書（Phase 1〜4構成）
```

## 5. 技術詳細

```
docs/tech/
├── architecture.md      — アーキテクチャ概要（3層構成・ディレクトリ構造・IPC境界図・コード構成規約）
├── ipc_design.md        — IPC設計（全8チャンネル定義・Preload API・型定義）
├── state_management.md  — 状態管理（Zustand採用、§4.0-4.3 スキーマ詳細）
├── save_load.md         — セーブ/ロード設計（SaveDataスキーマ・スロット・マイグレーション）
├── data_flow.md         — データフロー（全主要操作のシーケンス図）
└── build_deploy.md      — ビルド・デプロイ設計（electron-vite・パスエイリアス・Steam）
```

## 6. 検索データベース・レコード

```
docs/records/
├── ep1_records.md           — 第1話レコード詳細（商標）
├── ep2_records.md           — 第2話レコード詳細（特許基礎）
├── ep3_records.md           — 第3話レコード詳細（特許応用）
├── ep4_records.md           — 第4話レコード詳細（意匠）
├── ep5_records.md           — 第5話レコード詳細（全法域収束）
└── cross_episode_records.md — 横断レコード（ノイズB-xx / 暗の誘導D-xx）
```

## 7. UI詳細

```
docs/ui/
├── design_system.md       — UI全体方針・デザインシステム（全画面共通）
├── search_screens.md      — 検索画面群（SC-SEARCH-01〜06）
├── novel_screens.md       — ノベルパート画面（SC-STORY-01, 02）
├── phase_transitions.md   — フェーズ別UI変化
├── component_tree.md      — Reactコンポーネント設計
├── responsive_a11y.md     — レスポンシブ・a11y
├── investigation_board.md — 調査ボードUI（SC-REASON-01）
├── hypothesis_panel.md    — 仮説パネルUI（SC-REASON-02）
├── cross_reference_view.md — 照合ビューUI（SC-REASON-03〜05）
├── rebuttal_phase.md      — 反論フェーズUI（SC-REASON-06）
└── investigation_report.md — 調査レポートUI（SC-RESULT-01）
```

## 8. プロジェクト管理

| ファイル | 役割 |
|---------|------|
| [design_roadmap.md](design_roadmap.md) | 設計書充実ロードマップ |
| [implementation_progress.md](implementation_progress.md) | 実装フェーズ進捗トラッカー（マイルストーン別） |
| [issue_management.md](issue_management.md) | GitHub Issue管理要領（実装フェーズ） |
| [testing_guide.md](testing_guide.md) | テスト管理要領（作成・実行・フィードバック規約） |
| [仕様書.md](仕様書.md) | 文書案内インデックス（非正本） |
| [asset_list.md](asset_list.md) | アセット管理表（テンプレート） |

## 9. 自動チェック・ユーティリティスクリプト

### 整合性チェック

| スクリプト | 役割 |
|-----------|------|
| `check_all.sh` | 全チェック一括実行（`--quick` / `--verbose`） |
| `check_foreshadowing.sh` | 伏線整合性チェック |
| `check_cross_references.sh` | 相互参照（リンク・セクション番号）チェック |
| `check_glossary_terms.sh` | 用語表記チェック（ファイル指定 or 全件） |
| `check_glossary_compliance.sh` | 用語表記一括チェック（全ドキュメント） |
| `check_record_ids.sh` | レコード管理ID一意性・形式・マスタ整合チェック |
| `check_record_references.sh` | レコード間参照の存在確認 |
| `check_substories.sh` | サブストーリー参加レコードのSS-ID整合チェック |
| `check_anchor_references.sh` | GFMアンカー参照の有効性チェック |
| `check_undecided_consistency.sh` | 未決定事項ステータス整合チェック |
| `check_record_fields.sh` | レコードフィールド形式チェック |
| `check_scope_sync.sh` | MVP/Extendedスコープ同期チェック |
| `check_file_size.sh` | ソースファイル行数チェック（200行/300行閾値） |
| `check_code.sh` | コード品質チェック一括実行（typecheck/lint/test/行数） |

### 情報抽出・ユーティリティ

| スクリプト | 役割 |
|-----------|------|
| `get_episode_context.sh` | エピソード関連情報の一括抽出 |
| `get_change_checklist.sh` | 変更シナリオ別チェックリスト抽出 |
| `get_undecided_status.sh` | 未決定事項ステータス抽出 |
| `prepare_episode_edit.sh` | エピソード編集準備（上記の合成） |
| `get_roadmap_progress.sh` | ロードマップ進捗確認・手戻り影響分析 |
| `get_implementation_progress.sh` | 実装フェーズ進捗確認（マイルストーン別・次の着手可能Issue） |
| `sync_implementation_progress.sh` | 進捗トラッカーGitHub同期（Issue状態→チェックボックス自動更新） |

---

## 変更履歴

| 日付 | 変更内容 |
|------|---------|
| 2026-04-16 | §4 に文書体系是正計画書を追記 |
| 2026-04-13 | CLAUDE.md から分離して新規作成。カテゴリ別構成に再編 |
