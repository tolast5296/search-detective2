# 文書間矛盾検査ガイド

文書間の整合性を検証する際の手順。

## 発動条件

- 「整合性チェック」「矛盾がないか確認して」を依頼された場合
- 大規模な変更後の一括検証を行う場合
- セッション開始時の定期点検として実施する場合

## 自動チェック手順

### 1. 全チェック一括実行

```bash
bash scripts/check_all.sh
```

### 2. NG項目の詳細確認

```bash
bash scripts/check_all.sh --verbose
```

### 3. 個別スクリプトの再実行（修正後の確認）

- 用語: `bash scripts/check_glossary_terms.sh [file]`
- 伏線: `bash scripts/check_foreshadowing.sh`
- 相互参照: `bash scripts/check_cross_references.sh`
- アンカー: `bash scripts/check_anchor_references.sh`
- レコードID: `bash scripts/check_record_ids.sh`
- レコード参照: `bash scripts/check_record_references.sh`
- サブストーリー: `bash scripts/check_substories.sh`
- フィールド形式: `bash scripts/check_record_fields.sh`
- 未決定事項: `bash scripts/check_undecided_consistency.sh`
- スコープ同期: `bash scripts/check_scope_sync.sh`

## LLM意味チェック手順（自動チェック後に実施）

自動チェックでは検出できない意味的矛盾を確認する。対象は `docs/dependency_map.md` §3「手動チェック必須項目」の8項目。

### 1. ノイズ定義の一貫性

以下3箇所のノイズ定義を比較し、矛盾がないか確認:
- `docs/game_design_spec.md` §3.4（設計原則）
- `docs/foreshadowing_management.md` §1（B-xx具体定義）
- `docs/search_database_spec.md` §3.2（ノイズ混入ロジック）

### 2. おっふ構造のテーマ対称性

- `docs/foreshadowing_management.md` §6 のテーマ対称構造表
- 各 `docs/episodes/episode*.md` の §8 おっふ設計
- 1〜4話の対称性が崩れていないか確認

### 3. 検索スキルの3方向整合

- `docs/foreshadowing_management.md` §3 のスキル表（定義）
- 各 `docs/episodes/episode*.md` の §6 チュートリアル（実装）
- `docs/records/` の searchableKeywords（検索可能性）
- スキル定義 → チュートリアル実装 → 検索データの三方が整合するか確認

### 4. その他の手動チェック項目

- 混入度エスカレーション（低→中→中〜高→高→全開）
- サブストーリーの時系列可読性
- サブストーリーのメインストーリー無矛盾性
- レコード内容とエピソード設計の整合性
- IP法律知識の正確性
