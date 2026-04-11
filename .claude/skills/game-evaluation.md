# ゲーム評価ガイド

作品全体を**ゲームとして**評価する際の手順。MDA Framework + PLAY heuristics + ミステリー固有軸を用いた180点満点評価。

## 発動条件

### このスキルを使う場面
- 「ゲームとしての評価」「ゲームデザインの評価」を依頼された
- 「プレイ体験を評価して」「作品全体を評価して」と依頼された
- 設計段階で実装移行可否を判定したい
- ミステリーゲームとしてのジャンル適合性（Fair Play 原則等）を確認したい

### このスキルを使わない場面（混同注意）
- 「エピソードの評価」「話の品質評価」「伏線の評価」「第N話の評価」
  → `docs/evaluation/evaluation_guide.md`（話単位の物語設計評価）を使用する
- 「仕様書のレビュー」「game_design_spec.md の変更」
  → `.claude/skills/spec-review.md` を使用する
- 「文書管理体系の評価」
  → `docs/evaluation/document_management_evaluation.md` を参照する

既存の評価体系との役割分担：

| 評価書 | 対象 | 単位 |
|--------|------|------|
| `docs/evaluation/evaluation_guide.md` | 各話の物語・推理・伏線設計 | 話単位 × 5話 |
| `docs/evaluation/game_evaluation_guide.md` | ゲーム全体のデザイン・体験・ジャンル適合性 | 作品全体 |

## 評価前の準備

1. `docs/evaluation/game_evaluation_guide.md` を通読し、評価フレーム（MDA + PLAY + ミステリー固有軸）を把握する
2. `docs/evaluation/game_evaluation_template.md` をコピーし、以下の命名で作業ファイルを作成する
   ```
   docs/evaluation/game_evaluation_results_YYYYMMDDHHmm.md
   ```
3. 評価対象の設計書群を通読する
   - `docs/game_design_spec.md`（全体）
   - `docs/episodes/episode1.md` 〜 `episode5.md`
   - `docs/foreshadowing_management.md`
   - `docs/search_database_spec.md`
   - `docs/ui_spec.md` および `docs/ui/` 配下

## 評価実施手順

1. **定量評価**: テンプレートの7カテゴリ36項目を/5で採点する
   - M層 Mechanics（30点）
   - D層 Dynamics（30点）
   - A層 Aesthetics（30点）
   - PLAY-Gameplay（20点）
   - PLAY-Coolness/Entertainment（20点）
   - PLAY-Usability（20点）
   - ミステリー固有軸（30点）
2. **機械的検証**:
   ```bash
   bash scripts/check_foreshadowing.sh
   bash scripts/check_cross_references.sh
   bash scripts/check_glossary_compliance.sh
   ```
3. **定性所見の記述**: ゲーム体験コンセプト・強み・課題・実装リスク・独自性
4. **ボトルネック確認**:
   - M層 < 21点 → 判定を一段階下げる
   - ミステリー固有軸 < 21点 → 判定を一段階下げる
   - MY-1 Fair Play 原則 < 3/5 → 要再設計（D）固定
5. **総合判定**: 180点満点に対し S/A/B/C/D を決定

## 評価後の処理

1. 評価結果を `docs/evaluation/game_evaluation_results_YYYYMMDDHHmm.md` に保存する
2. 改善提案のうち優先度高の項目を `docs/game_design_spec.md` セクション7「未決定事項」に記録する
3. `docs/design_roadmap.md` への反映要否を検討する
4. 話単位の問題が見つかった場合は `docs/evaluation/evaluation_guide.md` 側の再評価を検討する
5. 用語・相互参照チェックを実行する
   ```bash
   bash scripts/check_glossary_terms.sh docs/evaluation/game_evaluation_results_YYYYMMDDHHmm.md
   bash scripts/check_cross_references.sh
   ```

## 注意事項

- 本評価は**設計段階の書類評価**である。実装後のプレイテスト評価ではない
- プレイテスト評価が必要になった場合は、Game Experience Questionnaire (GEQ) ベースの別フォームを追加する
- 評価結果は `evaluation_results_*.md`（話単位）と混同しないよう、必ず `game_evaluation_results_` プレフィックスを使う
