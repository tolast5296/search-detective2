# ロードマップ進捗確認ガイド

セッション開始時・作業方針の確認時に使用する。

## 進捗確認

1. `bash scripts/get_roadmap_progress.sh` を実行し、現在のPhaseと次のマイルストーンを確認する
2. 出力の「推奨スキル」に従い、該当するタスクガイドを参照する

## Phase別の参照先スキル

| Phase | 主なスキル | 補助スキル |
|-------|-----------|-----------|
| Phase 1 | narrative-design.md | spec-review.md |
| Phase 2 | search-database.md | narrative-design.md |
| Phase 3 | ui-jpplatpat.md | — |
| Phase 4 | electron-feature.md, save-system.md | — |
| Phase 5 | — | — |

## マイルストーン完了時

マイルストーンを達成したら:
1. `docs/design_roadmap.md` の進捗トラッカーで該当項目を `[x]` に変更する
2. `bash scripts/get_roadmap_progress.sh` で次のマイルストーンを確認する
3. 対象ファイルの変更履歴セクションに日付・変更内容を記録する

## 手戻り発生時

完了済みPhaseの成果物を修正する必要が生じた場合:

1. `bash scripts/get_roadmap_progress.sh --rework <修正対象のPhase番号>` を実行し、影響範囲を確認する
2. 出力の「関連する変更シナリオ」から適切なものを選び、`bash scripts/get_change_checklist.sh <シナリオ>` で詳細手順を取得する
3. 修正を実施する
4. 出力の「再検証が必要なマイルストーン」について:
   - 進捗トラッカーで該当項目を `[ ]` に戻す（unchecked）
   - 再検証が通ったら `[x]` に戻す
5. `bash scripts/check_foreshadowing.sh` を実行して整合性を確認する
6. 変更履歴に手戻りの理由と対応内容を記録する
