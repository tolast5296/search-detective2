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

---

## 3. 自動チェックと手動チェックの区分

### 自動チェック対象（`scripts/check_foreshadowing.sh`）

| チェック内容 | 対応するリスク |
|------------|-------------|
| B-xx IDがepisodeファイルに参照されているか | ノイズ設計の参照漏れ |
| 各話のスキルキーワードがepisodeファイルに含まれるか | スキル教育の実装漏れ |
| セクション番号参照が有効か | 参照切れ |
| レコードA〜Dの前提スキルが定義されているか | 発見チェーンの前提崩れ |

### 手動チェックが必要な項目

| チェック内容 | 理由 |
|------------|------|
| おっふのテーマ対称性（セクション6） | 意味的判断が必要 |
| ノイズの混入度エスカレーション | 段階の妥当性は人間判断 |
| 未決定事項ステータスの適切性 | ビジネス判断 |
| 用語の一貫性（glossary.md参照） | 文脈依存の表記揺れ |
| スキルの「体験する」設計の妥当性 | ゲームデザイン判断 |

---

## 変更履歴

<!-- 20件を上限とし、古い履歴はgit logを参照 -->

| 日付 | 変更内容 | 関連する未決定事項 |
|------|---------|-----------------|
| 2026-04-05 | 変更履歴セクションを追加 | — |
| 2026-04-06 | セクション3.4参照にgame_design_spec.mdへの明示的リンクを追加 | — |
| 2026-04-08 | game_design_spec.mdセクション4の番号整理に伴い、旧4.4〜4.6/4.7→4.4、旧4.7.1〜4.7.5→4.4.1〜4.4.5に参照を更新 | — |
