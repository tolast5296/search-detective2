# 文書間依存関係マップ

> 設計変更時に影響範囲を特定するための参照資料。
> 変更を行う前に、該当する「変更シナリオ」を確認し、影響先をすべてチェックすること。

## 1. ファイル間依存マトリクス

### 1.1 game_design_spec.md からの依存

| 変更元セクション | 影響先ファイル | 影響先セクション | 依存の種類 |
|---------------|-------------|---------------|----------|
| セクション3.3（フェーズ構成） | episodes/episode5.md | フェーズ記述全体 | 構造定義 |
| [セクション3.4](game_design_spec.md#34-検索ノイズと伏線配置)（ノイズ設計原則） | foreshadowing_management.md | セクション1 | 設計原則 |
| セクション4.4.1〜4.4.5 | episodes/episode1〜5.md | 各ファイル冒頭 | セクション番号参照（各話リダイレクト） |
| セクション7（未決定事項） | 全episodeファイル | ステータス依存の箇所 | ステータス管理 |

### 1.2 foreshadowing_management.md からの依存

| 変更元セクション | 影響先ファイル | 影響先セクション | 依存の種類 |
|---------------|-------------|---------------|----------|
| セクション1（B-xx ノイズ） | episodes/episode1〜4.md | セクション9（検索ノイズ） | ID参照・内容整合 |
| セクション1（B-xx 回収ポイント） | episodes/episode5.md | フェーズ2〜3B | 回収設計 |
| セクション2（D-xx） | episodes/episode5.md | フェーズ2〜3A | 回収設計 |
| セクション3（スキル教育） | episodes/episode1〜4.md | セクション6（チュートリアル） | スキル実装 |
| セクション3（第5話での使用） | episodes/episode5.md | フェーズ3B（レコードA〜D） | スキル活用 |
| セクション4（レコードA〜D） | セクション3（同ファイル内） | 前提スキル列 | 逆参照 |
| セクション6（テーマ対称構造） | episodes/episode1〜4.md | セクション8（おっふ設計） | テーマ整合 |

### 1.3 episodeファイルからの依存

| 変更元 | 影響先ファイル | 影響先セクション | 依存の種類 |
|-------|-------------|---------------|----------|
| episode1〜4.md セクション6（チュートリアル） | foreshadowing_management.md | セクション3（対応話のスキル表） | スキル定義の整合 |
| episode1〜4.md セクション9（ノイズ） | foreshadowing_management.md | セクション1（対応B-xx） | ノイズ内容の整合 |
| episode1〜4.md セクション8（おっふ） | foreshadowing_management.md | セクション6（テーマ対称） | テーマ整合 |
| episode5.md 全体 | foreshadowing_management.md | セクション1〜4, 8 | 回収・完全性 |

### 1.4 skillガイドの参照先

| skillガイド | 主な参照先 |
|------------|----------|
| narrative-design.md | foreshadowing_management.md（セクション1-2, 3, 6, 8）、game_design_spec.md（セクション7, 3.4.1） |
| spec-review.md | game_design_spec.md（セクション7）、foreshadowing_management.md |
| search-database.md | game_design_spec.md（セクション3.2）、各episodeファイル |

### 1.5 search_database_spec.md からの依存

| 変更元セクション | 影響先ファイル | 影響先セクション | 依存の種類 |
|---------------|-------------|---------------|----------|
| セクション1（データモデル） | records/ep{N}_records.md 全ファイル | 全レコード定義 | フィールド定義 |
| セクション1（データモデル） | records/cross_episode_records.md | 全レコード定義 | フィールド定義 |
| セクション4（サブストーリー管理） | records/ 全ファイル | サブストーリー参加情報 | SS-ID参照 |

### 1.6 records/ からの依存

| 変更元 | 影響先ファイル | 影響先セクション | 依存の種類 |
|-------|-------------|---------------|----------|
| records/ep{N}_records.md | episodes/episode{N}.md | 手がかりセクション | レコード内容の整合 |
| records/cross_episode_records.md | foreshadowing_management.md | セクション1-2（B-xx/D-xx） | 伏線IDの対応 |
| records/ep5_records.md | foreshadowing_management.md | セクション4（レコードA〜D） | 発見チェーンの対応 |
| records/ 全ファイル | search_database_spec.md | セクション2（マスタ一覧） | 索引テーブルの同期 |

### 1.7 実装スコープ方針（MVP/Extended）からの依存

| 変更元セクション | 影響先ファイル | 影響先セクション | 依存の種類 |
|---------------|-------------|---------------|----------|
| design_roadmap.md 実装スコープ方針 | game_design_spec.md | §3.5.1〜3.5.7 の [MVP]/[Extended] タグ | スコープ分類整合 |
| design_roadmap.md 実装スコープ方針 | game_design_spec.md | §7 #33 備考 | スコープ定義の正本 |
| game_design_spec.md §3.5 [MVP]/[Extended] タグ | design_roadmap.md | 実装スコープ方針スコープ分類表 | 双方向整合 |
| game_design_spec.md §7 #33 | design_roadmap.md | 実装スコープ方針 / フェーズ 4 タスク段階分類 | ステータス連動 |
| game_evaluation_results_202604110741.md §8.3 課題3 | design_roadmap.md / game_design_spec.md | 実装スコープ方針 / §7 #33 / §3.5 冒頭 | 典拠参照 |

---

## 2. 変更シナリオ別チェックリスト

### 2.1 エピソードの検索スキルを変更した場合

1. foreshadowing_management.md セクション3 → 対応話のスキル表を更新
2. foreshadowing_management.md セクション4 → レコードA〜Dの「前提スキル」列に影響がないか確認
3. foreshadowing_management.md セクション7 → 対応話の設計要件チェックを更新
4. foreshadowing_management.md セクション8 → スキル活用チェック表を更新
5. `bash scripts/check_foreshadowing.sh` を実行して整合性を確認

### 2.2 ノイズ内容（B-xx）を変更した場合

1. foreshadowing_management.md セクション1 → 対応B-xxの行を更新
2. 対応episode.md セクション9 → ノイズ記述を更新
3. episodes/episode5.md → 回収ポイントの記述を確認
4. foreshadowing_management.md セクション8 → 回収漏れチェック・エスカレーションチェックを再確認
5. `bash scripts/check_foreshadowing.sh` を実行して整合性を確認

### 2.3 おっふ構造を変更した場合

1. foreshadowing_management.md セクション6 → テーマ対称構造の対応行を更新
2. game_design_spec.md セクション4.4 → エピソード概要の整合性を確認
3. game_design_spec.md セクション7 #4 → おっふ構造のステータスを確認（確定済みの場合はユーザー承認が必要）
4. 対応episode.md セクション8 → おっふ設計の記述を更新

### 2.4 未決定事項を確定した場合

1. game_design_spec.md セクション7 → ステータスを「確定」に更新
2. 関連する全episodeファイル → 確定内容を反映
3. foreshadowing_management.md → 確定内容に影響するセクションを更新

### 2.5 エピソードの依頼内容・真相を変更した場合

1. 対応episode.md → 全セクションの整合性を確認
2. foreshadowing_management.md セクション3 → スキル教育の文脈が変わっていないか確認
3. foreshadowing_management.md セクション6 → おっふパターンの整合性を確認
4. foreshadowing_management.md セクション7 → 設計要件チェックを再確認
5. game_design_spec.md セクション4.4 → エピソード概要の更新
6. `bash scripts/check_foreshadowing.sh` を実行して整合性を確認

### 2.6 第5話の発見チェーン（レコード）を変更した場合

1. foreshadowing_management.md セクション4 → レコード表を更新
2. foreshadowing_management.md セクション3 → 前提スキルの「第5話での使用箇所」列を更新
3. foreshadowing_management.md セクション8 → スキル活用チェックを更新
4. episodes/episode5.md → 該当フェーズの記述を更新
5. `bash scripts/check_foreshadowing.sh` を実行して整合性を確認

### 2.7 相互参照の形式を変更した場合

1. 変更元ファイルの見出しテキストが変わった場合、自動生成アンカーIDも変わるため全参照元を更新
2. `grep -r "変更元ファイル名" docs/` で全参照箇所を検索
3. `bash scripts/check_foreshadowing.sh` を実行して整合性を確認

### 2.8 レコード内容を変更した場合

1. 対応 records/ep{N}_records.md → 該当レコードのフィールドを更新
2. search_database_spec.md セクション2 → マスタ索引テーブルを更新
3. 対応 episodes/episode{N}.md → 手がかりセクションの検索結果記述との整合を確認
4. search_database_spec.md セクション4 → サブストーリー参加レコードが変わる場合は更新
5. foreshadowing_management.md → ノイズ（B-xx）/暗の誘導（D-xx）レコードの場合は整合を確認
6. `bash scripts/check_foreshadowing.sh` を実行して整合性を確認

### 2.9 データモデル（フィールド定義）を変更した場合

1. search_database_spec.md セクション1 → 型定義を更新
2. records/ 全ファイル → 既存レコードのフィールドを新定義に合わせて更新
3. search_database_spec.md セクション3 → 検索ロジック（マッチング方式）に影響がないか確認

### 2.10 サブストーリーを追加・変更した場合

1. search_database_spec.md セクション4.3 → サブストーリー一覧テーブルを更新
2. 参加レコード → 各レコードの `substories` フィールドを更新
3. 接続キーの一貫性 → 参加レコードの出願人名/発明者名/キーワードが接続条件を満たすか確認
4. 時系列の妥当性 → 参加レコードの `filingDate` がサブストーリーの物語順序と整合するか確認
5. foreshadowing_management.md → B-xx/D-xxと重なるレコードがある場合は伏線体系との整合を確認

### 2.11 実装スコープ（MVP/Extended）を変更した場合

1. design_roadmap.md 実装スコープ方針セクションのスコープ分類表を更新
2. game_design_spec.md §3.5.1〜3.5.7 の該当サブセクション見出しの `[MVP]` / `[Extended]` タグを更新
3. game_design_spec.md §7 #33 備考を更新（ステータスが「確定」の場合はユーザー承認が必要）
4. design_roadmap.md フェーズ 4 のタスク段階分類（4-min-early / 4-min-core / 4-full）に影響があるか確認
5. 該当する `docs/ui/` サブ文書（例: §3.5.5 探偵評価 ↔ ui/investigation_report.md、§3.5.3 ビジュアル対比 ↔ ui/cross_reference_view.md）のスコープ記述と整合を確認
6. `bash scripts/check_cross_references.sh` を実行して相互参照の整合性を確認

---

## 3. 自動チェックと手動チェックの区分

### 自動チェック対象（`bash scripts/check_all.sh` で一括実行可能）

| チェック内容 | スクリプト | 対応するリスク |
|------------|----------|-------------|
| B-xx IDがepisodeファイルに参照されているか | check_foreshadowing.sh | ノイズ設計の参照漏れ |
| 各話のスキルキーワードがepisodeファイルに含まれるか | check_foreshadowing.sh | スキル教育の実装漏れ |
| セクション番号参照が有効か | check_cross_references.sh | 参照切れ |
| GFMアンカー参照（#anchor-id）が有効か | check_anchor_references.sh | 見出し変更による参照切れ |
| glossary.md §4 の表記揺れパターンに違反がないか | check_glossary_terms.sh | 用語表記の不統一 |
| 管理ID（R-xx）がrecords/内で一意か | check_record_ids.sh | レコードIDの重複 |
| レコード間参照（references）の参照先が存在するか | check_record_references.sh | 参照切れ |
| サブストーリー参加レコードのSS-IDが定義されているか | check_substories.sh | SS定義漏れ |
| レコードの種別・役割・伏線IDの整合性 | check_record_fields.sh | フィールド値の不整合 |
| レコードA〜Dの前提スキルが定義されているか | check_foreshadowing.sh | 発見チェーンの前提崩れ |
| §7 未決定事項のステータスと文書内容の整合 | check_undecided_consistency.sh | ステータス管理の乖離 |
| MVP/Extendedスコープタグの3方向整合 | check_scope_sync.sh | スコープ分類の矛盾 |

### 手動チェックが必要な項目

| チェック内容 | 理由 |
|------------|------|
| おっふのテーマ対称性（セクション6） | 意味的判断が必要 |
| ノイズの混入度エスカレーション | 段階の妥当性は人間判断 |
| 未決定事項ステータスの適切性 | ビジネス判断 |
| 用語の一貫性（glossary.md参照） | 文脈依存の表記揺れ |
| スキルの「体験する」設計の妥当性 | ゲームデザイン判断 |
| サブストーリーの時系列可読性（出願日順で物語が読めるか） | 物語設計判断 |
| サブストーリーのメインストーリー無矛盾性 | 物語整合の意味判断 |
| レコード内容とエピソード設計の整合性 | 推理構造との密結合 |

---

## 変更履歴

<!-- 20件を上限とし、古い履歴はgit logを参照 -->

| 日付 | 変更内容 | 関連する未決定事項 |
|------|---------|-----------------|
| 2026-04-05 | 変更履歴セクションを追加 | — |
| 2026-04-06 | セクション3.4参照にgame_design_spec.mdへの明示的リンクを追加 | — |
| 2026-04-08 | game_design_spec.mdセクション4の番号整理に伴い、旧4.4〜4.6/4.7→4.4、旧4.7.1〜4.7.5→4.4.1〜4.4.5に参照を更新 | — |
| 2026-04-08 | search_database_spec.md・records/の依存関係を追加（セクション1.5-1.6）。変更シナリオ2.8〜2.10（レコード・データモデル・サブストーリー）を追加。自動/手動チェック項目にレコード関連を追加 | — |
| 2026-04-12 | §3 自動チェック対象テーブルを更新。新規スクリプト5本（check_anchor_references.sh / check_undecided_consistency.sh / check_record_fields.sh / check_scope_sync.sh / check_all.sh）を反映 | — |
| 2026-04-11 | [game_evaluation_results_202604110741.md §8.3 課題3](evaluation/game_evaluation_results_202604110741.md) の改善提案（MVP/Extended 2段階実装）反映に伴い、§1.7「実装スコープ方針（MVP/Extended）からの依存」を追加（design_roadmap.md 実装スコープ方針 ↔ game_design_spec.md §3.5/§7 #33 の双方向依存）。§2.11「実装スコープ（MVP/Extended）を変更した場合」チェックリストを追加 | game_design_spec.md #33 |
