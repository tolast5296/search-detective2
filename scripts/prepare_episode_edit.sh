#!/usr/bin/env bash
# エピソード編集準備スクリプト
# エピソード編集に必要な事前情報をすべて一括出力する。
# get_episode_context.sh + get_change_checklist.sh + 各種バリデーションの合成。
#
# 使い方: bash scripts/prepare_episode_edit.sh <エピソード番号(1-5)> [変更シナリオ]
#
# 変更シナリオ（省略時はstory）:
#   skill  — 検索スキルを変更
#   noise  — ノイズ内容（B-xx）を変更
#   oppu   — おっふ構造を変更
#   story  — 依頼内容・真相を変更
#   record — 第5話の発見チェーン（レコード）を変更
#
# プロジェクトルートから実行すること。

set -uo pipefail
export LC_ALL=C.UTF-8

if [ $# -lt 1 ] || ! [[ "$1" =~ ^[1-5]$ ]]; then
  echo "使い方: bash scripts/prepare_episode_edit.sh <エピソード番号(1-5)> [変更シナリオ]"
  echo ""
  echo "変更シナリオ（省略時はstory）:"
  echo "  skill  — 検索スキルを変更"
  echo "  noise  — ノイズ内容（B-xx）を変更"
  echo "  oppu   — おっふ構造を変更"
  echo "  story  — 依頼内容・真相を変更"
  echo "  record — 第5話の発見チェーン（レコード）を変更"
  exit 1
fi

EP_NUM="$1"
SCENARIO="${2:-story}"

echo "╔══════════════════════════════════════════════════════════╗"
echo "║  エピソード${EP_NUM} 編集準備レポート（シナリオ: ${SCENARIO}）"
echo "╚══════════════════════════════════════════════════════════╝"
echo ""

# --- セクション1: エピソード関連情報 ---
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  1. エピソード関連情報"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
bash scripts/get_episode_context.sh "$EP_NUM"
echo ""

# --- セクション2: 変更シナリオ別チェックリスト ---
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  2. 変更チェックリスト"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
bash scripts/get_change_checklist.sh "$SCENARIO"
echo ""

# --- セクション3: 現在のバリデーション状態 ---
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  3. 現在のバリデーション状態"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

EPISODE_FILE="docs/episodes/episode${EP_NUM}.md"

# 3a. 伏線整合性（サマリーのみ）
echo "--- 伏線整合性 ---"
FORESHADOW_OUT=$(bash scripts/check_foreshadowing.sh 2>&1) || true
echo "$FORESHADOW_OUT" | tail -5
echo ""

# 3b. 用語表記（対象エピソードのみ）
echo "--- 用語表記（episode${EP_NUM}.md） ---"
if [ -f "$EPISODE_FILE" ]; then
  bash scripts/check_glossary_terms.sh "$EPISODE_FILE" 2>&1 | tail -5
else
  echo "(${EPISODE_FILE} 未作成)"
fi
echo ""

# --- セクション4: 編集時の注意事項 ---
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  4. 編集時の注意事項"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "- 編集後は check_foreshadowing.sh が PostToolUse フックで自動実行されます"
echo "- 用語表記も PostToolUse フックで自動チェックされます"
echo "- 編集完了後に bash scripts/check_cross_references.sh で相互参照を確認してください"
echo "- 変更履歴セクションへの日付・変更内容の記録を忘れずに"
