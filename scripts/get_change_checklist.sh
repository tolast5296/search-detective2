#!/usr/bin/env bash
# 変更シナリオ別チェックリスト抽出スクリプト
# dependency_map.md から指定シナリオのチェックリストを抽出する。
#
# 使い方: bash scripts/get_change_checklist.sh <シナリオ番号またはキーワード>
#
# シナリオ一覧:
#   2.1 | skill    — エピソードの検索スキルを変更した場合
#   2.2 | noise    — ノイズ内容（B-xx）を変更した場合
#   2.3 | oppu     — おっふ構造を変更した場合
#   2.4 | status   — 未決定事項を確定した場合
#   2.5 | story    — エピソードの依頼内容・真相を変更した場合
#   2.6 | record   — 第5話の発見チェーン（レコード）を変更した場合
#   2.7 | xref     — 相互参照の形式を変更した場合
#
# プロジェクトルートから実行すること。

set -euo pipefail
export LC_ALL=C.UTF-8

DOCS_DIR="docs"
DEP_MAP="${DOCS_DIR}/dependency_map.md"

if [ $# -lt 1 ]; then
  echo "使い方: bash scripts/get_change_checklist.sh <シナリオ番号またはキーワード>"
  echo ""
  echo "シナリオ一覧:"
  echo "  2.1 | skill    — エピソードの検索スキルを変更した場合"
  echo "  2.2 | noise    — ノイズ内容（B-xx）を変更した場合"
  echo "  2.3 | oppu     — おっふ構造を変更した場合"
  echo "  2.4 | status   — 未決定事項を確定した場合"
  echo "  2.5 | story    — エピソードの依頼内容・真相を変更した場合"
  echo "  2.6 | record   — 第5話の発見チェーン（レコード）を変更した場合"
  echo "  2.7 | xref     — 相互参照の形式を変更した場合"
  exit 1
fi

# キーワード→セクション番号のマッピング
case "$1" in
  2.1|skill)  SECTION="2.1" ;;
  2.2|noise)  SECTION="2.2" ;;
  2.3|oppu)   SECTION="2.3" ;;
  2.4|status) SECTION="2.4" ;;
  2.5|story)  SECTION="2.5" ;;
  2.6|record) SECTION="2.6" ;;
  2.7|xref)   SECTION="2.7" ;;
  *)
    echo "エラー: 不明なシナリオ「$1」"
    echo "bash scripts/get_change_checklist.sh で使用可能なシナリオを確認してください。"
    exit 1
    ;;
esac

echo "=== 変更シナリオ ${SECTION} のチェックリスト ==="
echo ""

# セクションヘッダーから次のセクション（### ）まで抽出
sed -n "/^### ${SECTION} /,/^### [0-9]/p" "$DEP_MAP" | sed '$d'
