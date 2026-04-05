# 仕様書レビューガイド

game_design_spec.md を変更する際のチェック手順。

## 編集前

1. 変更対象セクションを特定する
2. `bash scripts/get_undecided_status.sh` で該当項目のステータスを確認する（番号指定: `bash scripts/get_undecided_status.sh 7`）
3. ステータスが「確定」「構造確定」の場合、ユーザーに変更の承認を得る

## 編集中

- セクション番号・見出し構成を変更しない
- 他セクションへの参照（「4.5.4参照」等）が正しいことを確認する
- プロジェクト固有用語は既存の用法に従う

## 編集後

1. **セクション7の更新**: `bash scripts/get_undecided_status.sh` で現状を確認し、変更した項目のステータス・備考を更新する
2. **影響範囲の確認**: `bash scripts/get_change_checklist.sh <scenario>` で該当する変更シナリオのチェックリストを取得し、影響先を特定する
3. **伏線管理表の整合性**: エピソード関連の変更の場合、`bash scripts/check_foreshadowing.sh` を実行する
4. **相互参照の整合性**: `bash scripts/check_cross_references.sh` を実行し、リンク切れがないことを確認する
5. **用語の統一**: `bash scripts/check_glossary_terms.sh <変更したファイル>` で非推奨表記がないことを確認する
